import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import type { EarMeasure } from "./frame-analysis";

const LEFT_EYE_INDICES = [33, 160, 158, 133, 153, 144] as const;

const RIGHT_EYE_INDICES = [263, 387, 385, 362, 380, 373] as const;

function distance(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function earForEye(landmarks: NormalizedLandmark[], indices: readonly number[]): number {
  const p = indices.map((i) => landmarks[i]);
  const vertical1 = distance(p[1], p[5]);
  const vertical2 = distance(p[2], p[4]);
  const horizontal = distance(p[0], p[3]);
  if (horizontal === 0) return 0;
  return (vertical1 + vertical2) / (2 * horizontal);
}

export function computeEar(landmarks: NormalizedLandmark[]): EarMeasure {
  const left = earForEye(landmarks, LEFT_EYE_INDICES);
  const right = earForEye(landmarks, RIGHT_EYE_INDICES);
  return { left, right, average: (left + right) / 2 };
}
