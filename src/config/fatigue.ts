import type { FatigueConfig } from "../types/fatigue";

/** Configuración única de los umbrales del sistema experto. */
export const FATIGUE_CONFIG: FatigueConfig = {
  minBlinkRate: 10,
  criticalSessionMinutes: 45,
  distanceThresholdCm: 40,
  minAmbientLightLuma: 60,
  moderateVariableCount: 2,
  earOpenThreshold: 0.25,
  earClosedThreshold: 0.18,
  earConsecutiveFrames: 3,
  scoreWeights: {
    blinkRate: 25,
    distance: 25,
    ambientLight: 20,
    sessionDuration: 30
  }
};
