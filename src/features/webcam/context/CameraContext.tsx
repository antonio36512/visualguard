import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCamera } from "../hooks/useCamera";
import { useFrameProcessor } from "../../face-analysis/hooks/useFrameProcessor";
import { useCalibration } from "../../face-analysis/hooks/useCalibration";
import { useFatigueEngine } from "../../fatigue-engine/hooks/useFatigueEngine";
import { useSessionTimer } from "../../fatigue-engine/hooks/useSessionTimer";
import { useSessionPersistence } from "../../metrics/hooks/useSessionPersistence";
import { usePictureInPicture } from "../../../hooks/usePictureInPicture";
import { FATIGUE_CONFIG } from "../../../config/fatigue";
import type { CameraState } from "../../../types/guards";
import type { FrameAnalysis } from "../../face-analysis/services/frame-analysis";
import type { FatigueOutput } from "../../../types/fatigue";

const ACTIVE_STATUSES = new Set(["tracking", "calibrating", "noFaceDetected", "multipleFacesDetected"]);

interface CalibrationContext {
  phase: string;
  countdown: number;
  progress: number;
  referenceIpd: number | null;
  addSample: (ipd: number) => void;
  reset: () => void;
}

export interface CameraContextType {
  state: CameraState;
  stream: MediaStream | null;
  start: () => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  analysis: FrameAnalysis | null;
  calibration: CalibrationContext;
  calibrateNow: (ipd: number) => void;
  retryCalibration: () => void;
  fatigue: FatigueOutput | null;
  currentBlinkRate: number;
  currentDistance: number | null;
  currentLuma: number | null;
  sessionMinutes: number;
  forceEvaluate: () => void;
  autoPaused: boolean;
  isPipSupported: boolean;
  isPipActive: boolean;
  enterPip: () => Promise<void>;
  exitPip: () => Promise<void>;
}

export const CameraContext = createContext<CameraContextType | null>(null);

export function CameraProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { state, stream, start, stop, pause, resume, updateState } = useCamera();
  const calibration = useCalibration();
  const prevCalibrationRef = useRef(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const { isPipSupported, isPipActive, enterPip, exitPip, setVideoRef } = usePictureInPicture();
  const videoPipRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoPipRef.current;
    if (!video) return;

    if (stream && ACTIVE_STATUSES.has(state.status)) {
      video.srcObject = stream;
      video.play().catch(() => {});
    } else {
      video.srcObject = null;
    }
  }, [stream, state.status]);

  useEffect(() => {
    setVideoRef(videoPipRef.current);
    return () => setVideoRef(null);
  }, [setVideoRef]);

  const { analysis, calibrateNow, getBlinkRate, resetBlinkCount } = useFrameProcessor({
    stream,
    cameraState: state,
    isActive: isHomePage,
    onFaceState: (next) => {
      if (
        next.status === "noFaceDetected" ||
        next.status === "multipleFacesDetected" ||
        next.status === "calibrating" ||
        next.status === "tracking"
      ) {
        updateState(next);
      }
    },
  });

  const { sessionMinutes } = useSessionTimer(state.status === "tracking");
  const currentSessionId = useSessionPersistence(state.status, sessionMinutes);

  const {
    fatigue,
    currentBlinkRate,
    currentDistance,
    currentLuma,
    forceEvaluate,
  } = useFatigueEngine(analysis, state, FATIGUE_CONFIG, getBlinkRate, resetBlinkCount, currentSessionId, sessionMinutes);

  useEffect(() => {
    if (state.status === "calibrating" && !prevCalibrationRef.current) {
      prevCalibrationRef.current = true;
      calibration.start();
      calibration.waitForFace();
    }
  }, [state.status, calibration]);

  useEffect(() => {
    if (calibration.phase === "done" && calibration.referenceIpd !== null) {
      calibrateNow(calibration.referenceIpd);
      forceEvaluate();
      updateState({ status: "tracking" });
      calibration.reset();
      prevCalibrationRef.current = false;
    }
  }, [calibration.phase, calibration.referenceIpd, calibrateNow, forceEvaluate, updateState, calibration]);

  useEffect(() => {
    if (analysis && analysis.faceDetected && (calibration.phase === "waitingForFace" || calibration.phase === "counting")) {
      if (analysis.ipdPixels && analysis.ipdPixels > 0) {
        calibration.addSample(analysis.ipdPixels);
      }
    }
  }, [analysis?.ipdPixels, calibration.phase, calibration.addSample, analysis?.faceDetected]);

  const absenceStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (state.status === "tracking" || state.status === "calibrating") {
      absenceStartRef.current = null;
    } else if (state.status === "noFaceDetected" && absenceStartRef.current === null) {
      absenceStartRef.current = Date.now();
    }
  }, [state.status]);

  useEffect(() => {
    const id = setInterval(() => {
      if (absenceStartRef.current === null) return;
      const elapsed = Date.now() - absenceStartRef.current;
      if (elapsed >= 5 * 60 * 1000 && state.status !== "stopped") {
        setAutoPaused(true);
        stop();
      } else if (elapsed >= 30_000 && state.status === "noFaceDetected") {
        setAutoPaused(true);
        pause();
      }
    }, 1000);

    return () => clearInterval(id);
  }, [state.status, stop, pause]);

  useEffect(() => {
    if (state.status !== "paused" && state.status !== "stopped") {
      setAutoPaused(false);
    }
  }, [state.status]);

  useEffect(() => {
    start();
  }, [start]);

  const retryCalibration = useCallback(() => {
    calibration.reset();
    prevCalibrationRef.current = false;
    start();
  }, [calibration, start]);

  return (
    <CameraContext.Provider value={{
      state, stream, start, stop, pause, resume,
      analysis, calibrateNow, retryCalibration,
      calibration: {
        phase: calibration.phase,
        countdown: calibration.countdown,
        progress: calibration.progress,
        referenceIpd: calibration.referenceIpd,
        addSample: calibration.addSample,
        reset: calibration.reset,
      },
      fatigue, currentBlinkRate, currentDistance, currentLuma,
      sessionMinutes, forceEvaluate, autoPaused,
      isPipSupported, isPipActive, enterPip, exitPip,
    }}>
      <video ref={videoPipRef} autoPlay playsInline muted className="absolute opacity-0 pointer-events-none -z-10" />
      {children}
    </CameraContext.Provider>
  );
}

export function useCameraContext(): CameraContextType {
  const ctx = useContext(CameraContext);
  if (!ctx) {
    throw new Error("useCameraContext must be used within a CameraProvider");
  }
  return ctx;
}
