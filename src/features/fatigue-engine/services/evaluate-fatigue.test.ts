import { describe, expect, it } from "vitest";
import { FATIGUE_CONFIG } from "../../../config/fatigue";
import { MISSING_DATA_SENTINEL, type FatigueInput } from "../../../types/fatigue";
import { evaluateFatigue } from "./evaluate-fatigue";

const healthyInput: FatigueInput = {
  blinkRate: 12,
  estimatedDistance: 50,
  ambientLight: 100,
  sessionMinutes: 20
};

describe("evaluateFatigue", () => {
  it("returns an optimal result when every metric is in range", () => {
    expect(evaluateFatigue(healthyInput, FATIGUE_CONFIG)).toEqual({
      state: "optimo", score: 0, triggeredRules: [], recommendations: []
    });
  });

  it("returns a critical result when low blinking, short distance and a long session coincide", () => {
    const result = evaluateFatigue({ ...healthyInput, blinkRate: 9, estimatedDistance: 39, sessionMinutes: 46 }, FATIGUE_CONFIG);

    expect(result.state).toBe("critico");
    expect(result.score).toBe(100);
    expect(result.triggeredRules).toEqual(["parpadeo_bajo", "distancia_corta", "sesion_prolongada"]);
  });

  it("returns moderate when at least two non-critical variables are out of range", () => {
    const result = evaluateFatigue({ ...healthyInput, ambientLight: 59, estimatedDistance: 39 }, FATIGUE_CONFIG);

    expect(result.state).toBe("moderado");
    expect(result.score).toBe(45);
    expect(result.recommendations).toHaveLength(2);
  });

  it("marks a single triggered signal as moderado", () => {
    const result = evaluateFatigue({ ...healthyInput, blinkRate: 9 }, FATIGUE_CONFIG);

    expect(result).toMatchObject({ state: "moderado", score: 25, triggeredRules: ["parpadeo_bajo"] });
    expect(result.recommendations).toHaveLength(1);
  });

  it("does not trigger signals for exact threshold values", () => {
    const result = evaluateFatigue(
      { blinkRate: 10, estimatedDistance: 40, ambientLight: 60, sessionMinutes: 45 }, FATIGUE_CONFIG
    );

    expect(result).toEqual({ state: "optimo", score: 0, triggeredRules: [], recommendations: [] });
  });

  it("supports a session of zero minutes", () => {
    expect(evaluateFatigue({ ...healthyInput, sessionMinutes: 0 }, FATIGUE_CONFIG).state).toBe("optimo");
  });

  it("returns a safe result for NaN and missing runtime data", () => {
    const nanResult = evaluateFatigue({ ...healthyInput, blinkRate: Number.NaN }, FATIGUE_CONFIG);
    const missingResult = evaluateFatigue(
      { blinkRate: 12, estimatedDistance: 50, ambientLight: 100 } as unknown as FatigueInput,
      FATIGUE_CONFIG
    );

    expect(nanResult.triggeredRules).toEqual(["datos_invalidos"]);
    expect(missingResult).toMatchObject({ state: "moderado", score: 50 });
  });

  it("treats estimatedDistance -1 as missing data and does not trigger distancia_corta", () => {
    const result = evaluateFatigue({ ...healthyInput, estimatedDistance: MISSING_DATA_SENTINEL }, FATIGUE_CONFIG);

    expect(result.state).toBe("optimo");
    expect(result.score).toBe(0);
    expect(result.triggeredRules).toEqual([]);
  });

  it("treats ambientLight -1 as missing data and does not trigger iluminacion_baja", () => {
    const result = evaluateFatigue({ ...healthyInput, ambientLight: MISSING_DATA_SENTINEL }, FATIGUE_CONFIG);

    expect(result.state).toBe("optimo");
    expect(result.score).toBe(0);
    expect(result.triggeredRules).toEqual([]);
  });

  it("evaluates with only blinkRate and sessionMinutes when distance and luma are -1", () => {
    const result = evaluateFatigue(
      { blinkRate: 5, estimatedDistance: MISSING_DATA_SENTINEL, ambientLight: MISSING_DATA_SENTINEL, sessionMinutes: 20 },
      FATIGUE_CONFIG,
    );

    expect(result.state).toBe("moderado");
    expect(result.score).toBe(25);
    expect(result.triggeredRules).toEqual(["parpadeo_bajo"]);
  });

  it("does not count missing distance toward moderateVariableCount", () => {
    const result = evaluateFatigue(
      { blinkRate: 5, estimatedDistance: MISSING_DATA_SENTINEL, ambientLight: 30, sessionMinutes: 20 },
      FATIGUE_CONFIG,
    );

    expect(result.state).toBe("moderado");
    expect(result.triggeredRules).toEqual(["parpadeo_bajo", "iluminacion_baja"]);
    expect(result.triggeredRules).not.toContain("distancia_corta");
  });
});
