import { describe, expect, it } from "vitest";
import { computeEar } from "./ear";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

function makeLandmark(x: number, y: number): NormalizedLandmark {
  return { x, y, z: 0, visibility: 1 };
}

describe("computeEar", () => {
  it("returns 0 for both eyes when horizontal distance is 0", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 388 }, (_, i) =>
      makeLandmark(i < 200 ? 0.5 : 0.5, 0.5),
    );
    const result = computeEar(landmarks);
    expect(result.left).toBe(0);
    expect(result.right).toBe(0);
    expect(result.average).toBe(0);
  });

  it("computes EAR correctly for a single open eye", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    // Left eye: indices 33,160,158,133,153,144
    landmarks[33] = makeLandmark(0.3, 0.5);   // horizontal left
    landmarks[133] = makeLandmark(0.7, 0.5);  // horizontal right
    landmarks[160] = makeLandmark(0.5, 0.45); // vertical1 top
    landmarks[158] = makeLandmark(0.5, 0.45); // vertical2 top
    landmarks[153] = makeLandmark(0.5, 0.55); // vertical1 bottom
    landmarks[144] = makeLandmark(0.5, 0.55); // vertical2 bottom

    // Right eye: indices 263,387,385,362,380,373
    landmarks[263] = makeLandmark(0.8, 0.5);
    landmarks[362] = makeLandmark(1.2, 0.5);
    landmarks[387] = makeLandmark(1.0, 0.45);
    landmarks[385] = makeLandmark(1.0, 0.45);
    landmarks[380] = makeLandmark(1.0, 0.55);
    landmarks[373] = makeLandmark(1.0, 0.55);

    const result = computeEar(landmarks);
    // left: vertical1=0.1, vertical2=0.1, horizontal=0.4 → EAR = (0.1+0.1)/(2*0.4) = 0.25
    // right: same geometry → 0.25
    expect(result.left).toBeCloseTo(0.25, 4);
    expect(result.right).toBeCloseTo(0.25, 4);
    expect(result.average).toBeCloseTo(0.25, 4);
  });

  it("computes EAR for asymmetric eyes", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    // Left eye wide open
    landmarks[33] = makeLandmark(0.3, 0.5);
    landmarks[133] = makeLandmark(0.7, 0.5);
    landmarks[160] = makeLandmark(0.5, 0.4);
    landmarks[158] = makeLandmark(0.5, 0.4);
    landmarks[153] = makeLandmark(0.5, 0.6);
    landmarks[144] = makeLandmark(0.5, 0.6);
    // Right eye half-closed
    landmarks[263] = makeLandmark(0.8, 0.5);
    landmarks[362] = makeLandmark(1.2, 0.5);
    landmarks[387] = makeLandmark(1.0, 0.48);
    landmarks[385] = makeLandmark(1.0, 0.48);
    landmarks[380] = makeLandmark(1.0, 0.52);
    landmarks[373] = makeLandmark(1.0, 0.52);

    const result = computeEar(landmarks);
    // left: (0.2+0.2)/(2*0.4) = 0.5
    expect(result.left).toBeCloseTo(0.5, 4);
    // right: (0.04+0.04)/(2*0.4) = 0.1
    expect(result.right).toBeCloseTo(0.1, 4);
    expect(result.average).toBeCloseTo(0.3, 4);
  });
});
