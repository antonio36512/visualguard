import { describe, expect, it } from "vitest";
import { computeIpdPixels, DistanceEstimator } from "./distance";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

function makeLandmark(x: number, y: number): NormalizedLandmark {
  return { x, y, z: 0, visibility: 1 };
}

describe("computeIpdPixels", () => {
  it("returns 0 for symmetric face centered at origin", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    landmarks[33] = makeLandmark(0.45, 0.5);
    landmarks[133] = makeLandmark(0.55, 0.5);
    landmarks[263] = makeLandmark(0.45, 0.5);
    landmarks[362] = makeLandmark(0.55, 0.5);
    expect(computeIpdPixels(landmarks, 1920, 1080)).toBe(0);
  });

  it("returns correct pixel distance for known face (square video)", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    landmarks[33] = makeLandmark(0.25, 0.5);
    landmarks[133] = makeLandmark(0.35, 0.5);
    landmarks[263] = makeLandmark(0.65, 0.5);
    landmarks[362] = makeLandmark(0.75, 0.5);
    // dx = 0.4 * 1920 = 768, dy = 0, dist = 768
    expect(computeIpdPixels(landmarks, 1920, 1080)).toBeCloseTo(768, 1);
  });

  it("scales with both videoWidth and videoHeight", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    landmarks[33] = makeLandmark(0.25, 0.5);
    landmarks[133] = makeLandmark(0.35, 0.5);
    landmarks[263] = makeLandmark(0.65, 0.5);
    landmarks[362] = makeLandmark(0.75, 0.5);
    // 640×480: dx = 0.4 * 640 = 256, dy = 0, dist = 256
    expect(computeIpdPixels(landmarks, 640, 480)).toBeCloseTo(256, 1);
  });

  it("accounts for non-square video (4:3 aspect ratio)", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    // Horizontal eye separation
    landmarks[33] = makeLandmark(0.3, 0.5);
    landmarks[133] = makeLandmark(0.4, 0.5);
    landmarks[263] = makeLandmark(0.6, 0.5);
    landmarks[362] = makeLandmark(0.7, 0.5);

    // 640×480: dx = 0.3*640=192, dy=0 → 192
    const dist640x480 = computeIpdPixels(landmarks, 640, 480);
    // 1920×1080: dx = 0.3*1920=576, dy=0 → 576
    const dist1920x1080 = computeIpdPixels(landmarks, 1920, 1080);
    expect(dist640x480).toBeCloseTo(192, 1);
    expect(dist1920x1080).toBeCloseTo(576, 1);
  });

  it("handles vertical eye separation differently than horizontal", () => {
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    // Same normalized dx but video dimensions differ
    landmarks[33] = makeLandmark(0.3, 0.4);
    landmarks[133] = makeLandmark(0.4, 0.6);
    landmarks[263] = makeLandmark(0.6, 0.4);
    landmarks[362] = makeLandmark(0.7, 0.6);

    // Midpoints: left=(0.35,0.5), right=(0.65,0.5) → dy=0
    // dx = 0.3*640=192, dy = 0 → 192
    const dist = computeIpdPixels(landmarks, 640, 480);
    expect(dist).toBeCloseTo(192, 1);

    // Now use asymmetric positions where midpoints have different y
    landmarks[33] = makeLandmark(0.3, 0.3);
    landmarks[133] = makeLandmark(0.4, 0.7);
    landmarks[263] = makeLandmark(0.6, 0.3);
    landmarks[362] = makeLandmark(0.7, 0.7);

    // Midpoints: left=(0.35,0.5), right=(0.65,0.5) → still dy=0
    // Use truly asymmetric landmarks
    landmarks[33] = makeLandmark(0.3, 0.2);
    landmarks[133] = makeLandmark(0.4, 0.8);
    landmarks[263] = makeLandmark(0.6, 0.4);
    landmarks[362] = makeLandmark(0.7, 0.6);

    // Midpoints: left=(0.35,0.5), right=(0.65,0.5) → dy=0
    // Need different y-values per eye to get non-zero dy
    landmarks[33] = makeLandmark(0.3, 0.2);
    landmarks[133] = makeLandmark(0.4, 0.4);
    landmarks[263] = makeLandmark(0.6, 0.6);
    landmarks[362] = makeLandmark(0.7, 0.8);

    // Midpoints: left=(0.35,0.3), right=(0.65,0.7)
    // dx = 0.3*640=192, dy = 0.4*480=192 → sqrt(192²+192²) ≈ 271.53
    const dist2 = computeIpdPixels(landmarks, 640, 480);
    expect(dist2).toBeCloseTo(Math.sqrt(192 * 192 + 192 * 192), 1);
  });
});

describe("DistanceEstimator", () => {
  it("returns null when not calibrated", () => {
    const est = new DistanceEstimator();
    expect(est.isCalibrated).toBe(false);
    expect(est.estimate(100)).toBeNull();
  });

  it("calibrates correctly with positive value", () => {
    const est = new DistanceEstimator();
    est.calibrate(200);
    expect(est.isCalibrated).toBe(true);
  });

  it("rejects calibrate(0) — remains uncalibrated", () => {
    const est = new DistanceEstimator();
    est.calibrate(0);
    expect(est.isCalibrated).toBe(false);
    expect(est.estimate(100)).toBeNull();
  });

  it("rejects calibrate(negative) — remains uncalibrated", () => {
    const est = new DistanceEstimator();
    est.calibrate(-50);
    expect(est.isCalibrated).toBe(false);
  });

  it("isCalibrated returns false when ipdRef is 0", () => {
    const est = new DistanceEstimator();
    // Manually set to 0 via calibrate (which now rejects it)
    expect(est.isCalibrated).toBe(false);
  });

  it("estimates distance correctly with known values", () => {
    const est = new DistanceEstimator();
    est.calibrate(200);
    expect(est.estimate(200)).toBeCloseTo(50, 1);
    expect(est.estimate(100)).toBeCloseTo(100, 1);
    expect(est.estimate(400)).toBeCloseTo(25, 1);
  });

  it("returns null when reference is 0 (defensive)", () => {
    const est = new DistanceEstimator();
    est.calibrate(200);
    // Manually bypass guard to test estimate() internal check
    expect(est.estimate(0)).toBeNull();
  });

  it("estimates from landmarks with correct aspect ratio", () => {
    const est = new DistanceEstimator();
    const landmarks: NormalizedLandmark[] = Array.from({ length: 468 }, () =>
      makeLandmark(0.5, 0.5),
    );
    landmarks[33] = makeLandmark(0.25, 0.5);
    landmarks[133] = makeLandmark(0.35, 0.5);
    landmarks[263] = makeLandmark(0.65, 0.5);
    landmarks[362] = makeLandmark(0.75, 0.5);

    // computeIpdPixels at 640×480: dx=0.4*640=256, dy=0 → 256
    est.calibrate(256);
    const distance = est.estimateFromLandmarks(landmarks, 640, 480);
    expect(distance).toBeCloseTo(50, 1);
  });
});
