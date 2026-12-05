import { useEffect, useRef, type ReactNode } from "react";
import type { CameraState } from "../../../types/guards";
import { Skeleton } from "../../../components/ui";

interface Props {
  stream: MediaStream | null;
  state: CameraState;
  className?: string;
  children?: ReactNode;
}

const ACTIVE_STATUSES = new Set(["tracking", "calibrating", "noFaceDetected", "multipleFacesDetected"]);

export function CameraPreview({ stream, state, className = "", children }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (stream && ACTIVE_STATUSES.has(state.status)) {
      video.srcObject = stream;
      video.play().catch(() => {});
    } else {
      video.srcObject = null;
    }
  }, [stream, state.status]);

  if (state.status === "loading") {
    return (
      <div className={`aspect-video animate-fade-in ${className}`}>
        <Skeleton variant="rect" className="h-full" />
      </div>
    );
  }

  return (
    <div className={`relative aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-lg dark:border-slate-700 ${className}`}>
      <video
        ref={videoRef}
        muted
        playsInline
        aria-label="Vista previa de cámara"
        className="h-full w-full object-cover animate-fade-in"
      />
      {children}
    </div>
  );
}
