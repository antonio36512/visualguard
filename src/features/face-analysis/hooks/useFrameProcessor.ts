import { useCallback, useEffect, useRef, useState } from "react";
import { createFaceLandmarker, detectFace } from "../services/face-landmarker";
import { computeEar } from "../services/ear";
import { BlinkDetector } from "../services/blink";
import { DistanceEstimator, computeIpdPixels } from "../services/distance";
import { sampleLuma } from "../services/luma";
import type { FrameAnalysis } from "../services/frame-analysis";
import { FATIGUE_CONFIG } from "../../../config/fatigue";
import type { CameraState } from "../../../types/guards";
import { logError } from "../../../utils/log-error";

interface Props {
  stream: MediaStream | null;
  cameraState: CameraState;
  isActive?: boolean;
  onFaceState: (state: CameraState) => void;
}

const ACTIVE_STATUSES = new Set([
  "tracking",
  "calibrating",
  "noFaceDetected",
  "multipleFacesDetected",
]);

const NO_FACE_THRESHOLD = 15;

function isCameraActive(status: string): boolean {
  return ACTIVE_STATUSES.has(status);
}

export function useFrameProcessor({ stream, cameraState, isActive = true, onFaceState }: Props) {
  const [analysis, setAnalysis] = useState<FrameAnalysis | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafId = useRef(0);
  const startTime = useRef(0);
  const landmarkerRef = useRef<Awaited<ReturnType<typeof createFaceLandmarker>> | null>(null);
  const blinkDetector = useRef(
    new BlinkDetector(FATIGUE_CONFIG.earClosedThreshold, FATIGUE_CONFIG.earConsecutiveFrames, FATIGUE_CONFIG.earOpenThreshold),
  );
  const distanceEstimator = useRef(new DistanceEstimator());
  const lumaAccumulator = useRef<number[]>([]);
  const activeStreamRef = useRef<MediaStream | null>(null);

  const cameraStateRef = useRef(cameraState);
  cameraStateRef.current = cameraState;

  const onFaceStateRef = useRef(onFaceState);
  onFaceStateRef.current = onFaceState;

  const noFaceFrames = useRef(0);
  const multipleFacesFrames = useRef(0);

  useEffect(() => {
    activeStreamRef.current = stream;

    if (!stream) return;

    const isActive = isCameraActive(cameraState.status);

    if (isActive && !videoRef.current) {
      noFaceFrames.current = 0;
      multipleFacesFrames.current = 0;

      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      video.play().catch(() => {});
      videoRef.current = video;

      const waitForVideoReady = new Promise<void>((resolve) => {
        if (video.readyState >= 2) {
          resolve();
          return;
        }
        video.addEventListener("loadeddata", () => resolve(), { once: true });
      });

      waitForVideoReady.then(() => {
        if (!videoRef.current) return;

        if (!landmarkerRef.current) {
          createFaceLandmarker()
            .then((landmarker) => {
              landmarkerRef.current = landmarker;
              startTime.current = performance.now();
              onFaceStateRef.current({
                status: distanceEstimator.current.isCalibrated ? "tracking" : "calibrating",
              });
              loop(performance.now());
            })
            .catch((err) => {
              logError("useFrameProcessor.init", err);
              onFaceStateRef.current({ status: "error", message: "No se pudo cargar el modelo facial." });
            });
        } else {
          onFaceStateRef.current({
            status: distanceEstimator.current.isCalibrated ? "tracking" : "calibrating",
          });
          loop(performance.now());
        }
      });
    } else if (!isActive && videoRef.current) {
      cancelAnimationFrame(rafId.current);
      videoRef.current.pause();
      videoRef.current.srcObject = null;
      videoRef.current = null;
    }

    return () => {
      const nextStatus = cameraStateRef.current.status;
      const isNextActive = isCameraActive(nextStatus);
      const streamChanged = activeStreamRef.current !== stream;

      if (!isNextActive || streamChanged) {
        cancelAnimationFrame(rafId.current);
        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.srcObject = null;
          videoRef.current = null;
        }
      }
    };
  }, [stream, cameraState.status]);

  function loop(now: number): void {
    if (!isActive) {
      rafId.current = requestAnimationFrame(loop);
      return;
    }

    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker || video.readyState < 2) {
      rafId.current = requestAnimationFrame(loop);
      return;
    }

    const timestamp = now - startTime.current;
    const { landmarks, faceCount } = detectFace(landmarker, video, timestamp);

    const faceDetected = landmarks !== null && landmarks.length > 0 && faceCount > 0;
    const multipleFaces = faceCount > 1;

    if (multipleFaces) {
      noFaceFrames.current = 0;
      multipleFacesFrames.current++;
    } else if (!faceDetected) {
      multipleFacesFrames.current = 0;
      noFaceFrames.current++;
    } else {
      noFaceFrames.current = 0;
      multipleFacesFrames.current = 0;
    }

    const currentStatus = cameraStateRef.current.status;
    const isCalibrating = currentStatus === "calibrating";

    if (!isCalibrating) {
      if (multipleFaces && multipleFacesFrames.current === NO_FACE_THRESHOLD) {
        onFaceStateRef.current({ status: "multipleFacesDetected" });
      } else if (!faceDetected && noFaceFrames.current === NO_FACE_THRESHOLD) {
        onFaceStateRef.current({ status: "noFaceDetected" });
      } else if (
        faceDetected &&
        !multipleFaces &&
        (currentStatus === "noFaceDetected" || currentStatus === "multipleFacesDetected")
      ) {
        noFaceFrames.current = 0;
        multipleFacesFrames.current = 0;
        onFaceStateRef.current({ status: "tracking" });
      }
    }

    let ear = { left: 0, right: 0, average: 0 };
    let isBlinking = false;
    let ipdPixels: number | null = null;
    let distanceCm: number | null = null;

    if (faceDetected && landmarks && landmarks[0]) {
      const faceLandmarks = landmarks[0];
      ear = computeEar(faceLandmarks);
      isBlinking = blinkDetector.current.update(ear.average);
      ipdPixels = computeIpdPixels(faceLandmarks, video.videoWidth, video.videoHeight);

      if (distanceEstimator.current.isCalibrated) {
        distanceCm = distanceEstimator.current.estimateFromLandmarks(faceLandmarks, video.videoWidth, video.videoHeight);
      }
    }

    const currentLuma = sampleLuma(video);
    lumaAccumulator.current.push(currentLuma);

    const frame: FrameAnalysis = {
      landmarks: faceDetected && landmarks ? landmarks[0] : null,
      ear,
      isBlinking,
      blinkCount: blinkDetector.current.blinkRate,
      distanceCm,
      luma: currentLuma,
      faceDetected,
      multipleFaces,
      ipdPixels,
      timestamp,
    };

    setAnalysis(frame);
    rafId.current = requestAnimationFrame(loop);
  }

  const calibrateNow = useCallback((ipdPixels: number) => {
    distanceEstimator.current.calibrate(ipdPixels);
  }, []);

  const getAccumulatedLuma = useCallback((): number => {
    const values = lumaAccumulator.current;
    if (values.length === 0) return 0;
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    lumaAccumulator.current = [];
    return avg;
  }, []);

  const resetBlinkCount = useCallback(() => {
    blinkDetector.current.reset();
  }, []);

  const getBlinkRate = useCallback((): number => {
    return blinkDetector.current.blinkRate;
  }, []);

  return {
    analysis,
    videoRef,
    calibrateNow,
    getAccumulatedLuma,
    resetBlinkCount,
    getBlinkRate,
  };
}
