import { useCallback, useEffect, useRef, useState } from "react";
import type { CameraState } from "../../../types/guards";
import { logError } from "../../../utils/log-error";

export interface UseCameraOptions {
  facingMode?: "user" | "environment";
  preferredDeviceId?: string;
}

export interface UseCameraReturn {
  state: CameraState;
  stream: MediaStream | null;
  start: () => Promise<void>;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  devices: MediaDeviceInfo[];
  switchCamera: () => Promise<void>;
  updateState: (next: CameraState) => void;
}

const DEFAULT_OPTIONS: UseCameraOptions = { facingMode: "user" };

export function useCamera(options?: UseCameraOptions): UseCameraReturn {
  const merged = { ...DEFAULT_OPTIONS, ...options };
  const [state, setState] = useState<CameraState>({ status: "loading" });
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const currentFacing = useRef<string>(merged.facingMode ?? "user");

  function releaseStream(): void {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
      setStream(null);
    }
  }

  const start = useCallback(async () => {
    setState({ status: "loading" });

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: currentFacing.current,
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setState({ status: "calibrating" });
    } catch (err) {
      logError("useCamera.start", err);

      if (err instanceof DOMException) {
        if (
          err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError"
        ) {
          setState({ status: "permissionDenied" });
          return;
        }
        if (
          err.name === "NotFoundError" ||
          err.name === "DevicesNotFoundError"
        ) {
          setState({ status: "cameraUnavailable" });
          return;
        }
      }

      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Error desconocido al iniciar la cámara",
      });
    }
  }, []);

  const stop = useCallback(() => {
    releaseStream();
    setState({ status: "stopped" });
  }, []);

  const pause = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.enabled = false;
      }
    }
    setState({ status: "paused" });
  }, []);

  const resume = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.enabled = true;
      }
      setState({ status: "tracking" });
    } else {
      start();
    }
  }, [start]);

  const updateState = useCallback((next: CameraState) => {
    setState(next);
  }, []);

  const switchCamera = useCallback(async () => {
    const allDevices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = allDevices.filter((d) => d.kind === "videoinput");

    if (videoInputs.length < 2) return;

    const currentIndex = videoInputs.findIndex(
      (d) => d.deviceId === streamRef.current?.getVideoTracks()[0]?.getSettings().deviceId
    );
    const nextIndex = (currentIndex + 1) % videoInputs.length;
    const nextDevice = videoInputs[nextIndex];

    currentFacing.current = nextDevice.label.toLowerCase().includes("back")
      ? "environment"
      : "user";

    releaseStream();
    await start();
  }, [start]);

  useEffect(() => {
    navigator.mediaDevices
      .enumerateDevices()
      .then((all) => setDevices(all.filter((d) => d.kind === "videoinput")))
      .catch(() => {});

    const handler = () => {
      navigator.mediaDevices
        .enumerateDevices()
        .then((all) => setDevices(all.filter((d) => d.kind === "videoinput")))
        .catch(() => {});
    };

    navigator.mediaDevices.addEventListener("devicechange", handler);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", handler);
    };
  }, []);

  useEffect(() => {
    return () => {
      releaseStream();
    };
  }, []);

  return { state, stream, start, stop, pause, resume, devices, switchCamera, updateState };
}
