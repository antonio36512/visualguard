import { useEffect, useRef } from "react";
import type { CameraState } from "../../../types/guards";
import { Skeleton } from "../../../components/ui";

interface Props {
  stream: MediaStream | null;
  state: CameraState;
  className?: string;
}

export function CameraPreview({ stream, state, className = "" }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const activeStatuses = new Set(["tracking", "calibrating", "noFaceDetected", "multipleFacesDetected"]);
    if (stream && activeStatuses.has(state.status)) {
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
    <div className={`relative aspect-video overflow-hidden bg-black ${className}`}>
      <video
        ref={videoRef}
        muted
        playsInline
        className="h-full w-full object-cover animate-fade-in"
      />
    </div>
  );
}
