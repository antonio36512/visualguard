/** Métricas numéricas agregadas que recibe el motor de fatiga. */
export interface FatigueInput {
  blinkRate: number;
  estimatedDistance: number;
  ambientLight: number;
  sessionMinutes: number;
}

/** Umbrales y pesos de una evaluación de fatiga. */
export interface FatigueConfig {
  minBlinkRate: number;
  criticalSessionMinutes: number;
  distanceThresholdCm: number;
  minAmbientLightLuma: number;
  moderateVariableCount: number;
  earOpenThreshold: number;
  earClosedThreshold: number;
  earConsecutiveFrames: number;
  scoreWeights: {
    blinkRate: number;
    distance: number;
    ambientLight: number;
    sessionDuration: number;
  };
}

/** Valor centinela para datos faltantes en el motor de fatiga (-1). */
export const MISSING_DATA_SENTINEL = -1;

/** Nivel de riesgo que se presenta en la interfaz. */
export type FatigueState = "optimo" | "moderado" | "critico";

/** Resultado inmutable y serializable de una evaluación de fatiga. */
export interface FatigueOutput {
  state: FatigueState;
  score: number;
  triggeredRules: string[];
  recommendations: string[];
}
