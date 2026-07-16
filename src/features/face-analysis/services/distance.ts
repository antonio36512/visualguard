import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

function midpoint(a: NormalizedLandmark, b: NormalizedLandmark): { x: number; y: number } {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function pixelDistance(a: { x: number; y: number }, b: { x: number; y: number }, w: number, h: number): number {
  const dx = (a.x - b.x) * w;
  const dy = (a.y - b.y) * h;
  return Math.sqrt(dx * dx + dy * dy);
}

export function computeIpdPixels(landmarks: NormalizedLandmark[], videoWidth = 1, videoHeight = 1): number {
  const leftCenter = midpoint(landmarks[33], landmarks[133]);
  const rightCenter = midpoint(landmarks[263], landmarks[362]);
  return pixelDistance(leftCenter, rightCenter, videoWidth, videoHeight);
}

const CALIBRATION_DISTANCE_CM = 50;

export class DistanceEstimator {
  private ipdRef: number | null = null;

  get isCalibrated(): boolean {
    return this.ipdRef !== null && this.ipdRef > 0;
  }

  calibrate(ipdPixels: number): void {
    if (ipdPixels <= 0) return;
    this.ipdRef = ipdPixels;
  }

  estimate(ipdPixels: number): number | null {
    if (this.ipdRef === null || this.ipdRef === 0 || ipdPixels === 0) return null;
    return (CALIBRATION_DISTANCE_CM * this.ipdRef) / ipdPixels;
  }

  estimateFromLandmarks(landmarks: NormalizedLandmark[], videoWidth = 1, videoHeight = 1): number | null {
    const ipd = computeIpdPixels(landmarks, videoWidth, videoHeight);
    return this.estimate(ipd);
  }
}
