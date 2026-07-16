import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFatigueEngine } from "./useFatigueEngine";
import { FATIGUE_CONFIG } from "../../../config/fatigue";

describe("useFatigueEngine", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls evaluateFatigue automatically after EVALUATION_INTERVAL_MS elapses", () => {
    const getBlinkRate = vi.fn(() => 0);
    const resetBlinkCount = vi.fn();

    const { result } = renderHook(() =>
      useFatigueEngine(
        null,
        { status: "tracking" },
        FATIGUE_CONFIG,
        getBlinkRate,
        resetBlinkCount,
      ),
    );

    expect(result.current.fatigue).toBeNull();
    expect(getBlinkRate).not.toHaveBeenCalled();
    expect(resetBlinkCount).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(61000);
    });

    expect(getBlinkRate).toHaveBeenCalledTimes(1);
    expect(resetBlinkCount).toHaveBeenCalledTimes(1);
    expect(result.current.fatigue).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(61000);
    });

    expect(getBlinkRate).toHaveBeenCalledTimes(2);
    expect(resetBlinkCount).toHaveBeenCalledTimes(2);
  });

  it("does not reset the evaluation interval when sessionMinutes changes every second", () => {
    const getBlinkRate = vi.fn(() => 0);
    const resetBlinkCount = vi.fn();

    renderHook(() =>
      useFatigueEngine(
        null,
        { status: "tracking" },
        FATIGUE_CONFIG,
        getBlinkRate,
        resetBlinkCount,
      ),
    );

    // 59 ticks of 1s = 59000ms — interval should NOT have fired yet
    for (let i = 0; i < 59; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }

    expect(getBlinkRate).toHaveBeenCalledTimes(0);

    // 1 more tick = 60000ms, interval fires on the 60th tick
    // Without the ref fix, each tick would recreate runEvaluation, resetting the 60s timer
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(getBlinkRate).toHaveBeenCalledTimes(1);
  });

  it("forceEvaluate triggers an evaluation immediately", () => {
    const getBlinkRate = vi.fn(() => 5);
    const resetBlinkCount = vi.fn();

    const { result } = renderHook(() =>
      useFatigueEngine(
        null,
        { status: "tracking" },
        FATIGUE_CONFIG,
        getBlinkRate,
        resetBlinkCount,
      ),
    );

    act(() => {
      result.current.forceEvaluate();
    });

    expect(getBlinkRate).toHaveBeenCalledTimes(1);
    expect(resetBlinkCount).toHaveBeenCalledTimes(1);
    expect(result.current.fatigue).not.toBeNull();
  });
});
