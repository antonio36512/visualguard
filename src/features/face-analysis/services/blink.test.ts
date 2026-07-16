import { describe, expect, it } from "vitest";
import { BlinkDetector } from "./blink";

describe("BlinkDetector", () => {
  it("counts one blink per close→open transition", () => {
    const detector = new BlinkDetector(0.18, 3, 0.25);
    // EAR sequence: open → closed → open
    expect(detector.update(0.3)).toBe(false);  // open
    expect(detector.update(0.15)).toBe(false); // closed frame 1
    expect(detector.update(0.15)).toBe(false); // closed frame 2
    expect(detector.update(0.15)).toBe(true);  // closed frame 3 → blink detected
    expect(detector.update(0.25)).toBe(false); // opens → blinkCount++
    expect(detector.blinkRate).toBe(1);
  });

  it("does not count a second blink on the same close→open→close cycle", () => {
    const detector = new BlinkDetector(0.18, 3, 0.25);
    // One full cycle
    detector.update(0.3);
    detector.update(0.15); detector.update(0.15); detector.update(0.15);
    detector.update(0.25); // opens → 1 blink
    // Stay open — no extra count
    detector.update(0.3);
    detector.update(0.3);
    expect(detector.blinkRate).toBe(1);
  });

  it("does not count a blink when consecutive closed frames are below required", () => {
    const detector = new BlinkDetector(0.18, 3, 0.25);
    detector.update(0.3);
    detector.update(0.15); // closed frame 1
    detector.update(0.15); // closed frame 2
    detector.update(0.25); // opens before reaching requiredFrames=3
    expect(detector.blinkRate).toBe(0);
  });

  it("requires EAR >= earOpenThreshold to consider eye open (hysteresis)", () => {
    const detector = new BlinkDetector(0.18, 3, 0.25);
    // Close
    detector.update(0.3);
    detector.update(0.15); detector.update(0.15); detector.update(0.15);
    // Eye opens slightly (0.20) — above closed (0.18) but below open (0.25)
    // Should stay in closed state, no blink counted
    detector.update(0.20);
    expect(detector.blinkRate).toBe(0);
    // Now fully open (0.25)
    detector.update(0.25);
    expect(detector.blinkRate).toBe(1);
  });

  it("blinkRate returns cumulative count after multiple blinks", () => {
    const detector = new BlinkDetector(0.18, 3, 0.25);
    // Blink 1
    detector.update(0.3);
    detector.update(0.15); detector.update(0.15); detector.update(0.15);
    detector.update(0.25);
    // Blink 2
    detector.update(0.15); detector.update(0.15); detector.update(0.15);
    detector.update(0.25);
    expect(detector.blinkRate).toBe(2);
  });

  it("reset clears blink count and state", () => {
    const detector = new BlinkDetector(0.18, 3, 0.25);
    detector.update(0.3);
    detector.update(0.15); detector.update(0.15); detector.update(0.15);
    detector.update(0.25);
    expect(detector.blinkRate).toBe(1);
    detector.reset();
    expect(detector.blinkRate).toBe(0);
    // Can start fresh
    detector.update(0.3);
    detector.update(0.15); detector.update(0.15); detector.update(0.15);
    detector.update(0.25);
    expect(detector.blinkRate).toBe(1);
  });
});
