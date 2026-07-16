import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export interface FrameAnalysis {
  landmarks: NormalizedLandmark[] | null;
  ear: EarMeasure;
  isBlinking: boolean;
  blinkCount: number;
  distanceCm: number | null;
  luma: number | null;
  faceDetected: boolean;
  multipleFaces: boolean;
  ipdPixels: number | null;
  timestamp: number;
}

export interface EarMeasure {
  left: number;
  right: number;
  average: number;
}
