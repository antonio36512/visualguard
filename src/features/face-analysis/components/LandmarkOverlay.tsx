import { useEffect, useRef } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

interface Props {
  landmarks: NormalizedLandmark[] | null;
  videoWidth: number;
  videoHeight: number;
}

const EYE_CONTOUR = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246,
  263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466,
];

const FACE_OUTLINE = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378,
  400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21,
  54, 103, 67, 109, 10,
];

export function LandmarkOverlay({ landmarks, videoWidth, videoHeight }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = videoWidth;
    canvas.height = videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!landmarks) return;

    const scaleX = canvas.width;
    const scaleY = canvas.height;

    ctx.fillStyle = "rgba(0, 255, 100, 0.8)";
    ctx.strokeStyle = "rgba(0, 255, 100, 0.5)";
    ctx.lineWidth = 1;

    for (const idx of EYE_CONTOUR) {
      const lm = landmarks[idx];
      ctx.beginPath();
      ctx.arc(lm.x * scaleX, lm.y * scaleY, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(0, 150, 255, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < FACE_OUTLINE.length; i++) {
      const lm = landmarks[FACE_OUTLINE[i]];
      const x = lm.x * scaleX;
      const y = lm.y * scaleY;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }, [landmarks, videoWidth, videoHeight]);

  if (!landmarks) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
