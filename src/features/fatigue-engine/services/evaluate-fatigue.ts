import { MISSING_DATA_SENTINEL, type FatigueConfig, type FatigueInput, type FatigueOutput } from "../../../types/fatigue";

const RULES = {
  lowBlinkRate: "parpadeo_bajo",
  shortDistance: "distancia_corta",
  lowAmbientLight: "iluminacion_baja",
  longSession: "sesion_prolongada",
  invalidInput: "datos_invalidos"
} as const;

const RECOMMENDATIONS = {
  lowBlinkRate: "La cámara detecta poco parpadeo. Parpadea 5 veces ahora.",
  shortDistance: "Tu rostro está muy cerca de la pantalla según la estimación de la webcam. Aléjate.",
  lowAmbientLight: "El ambiente está muy oscuro según tu cámara. Enciende más luces.",
  longSession: "Llevas mucho tiempo continuo frente a la pantalla. Toma una pausa visual.",
  invalidInput: "No se pudieron evaluar todas las métricas. Continúa mirando a la cámara para reanudar el análisis."
} as const;

interface SignalEvaluation {
  triggeredRules: string[];
  recommendations: string[];
  score: number;
  isLowBlinkRate: boolean;
  isShortDistance: boolean;
  isLongSession: boolean;
}

function isMissing(value: number): boolean {
  return value === MISSING_DATA_SENTINEL;
}

function isInvalidNumber(value: unknown): boolean {
  return typeof value !== "number" || !Number.isFinite(value);
}

function evaluateSignals(input: FatigueInput, config: FatigueConfig): SignalEvaluation {
  const triggeredRules: string[] = [];
  const recommendations: string[] = [];
  let score = 0;
  const isLowBlinkRate = input.blinkRate < config.minBlinkRate;
  const hasDistance = !isMissing(input.estimatedDistance);
  const isShortDistance = hasDistance && input.estimatedDistance < config.distanceThresholdCm;
  const hasLuma = !isMissing(input.ambientLight);
  const isLowAmbientLight = hasLuma && input.ambientLight < config.minAmbientLightLuma;
  const isLongSession = input.sessionMinutes > config.criticalSessionMinutes;

  if (isLowBlinkRate) {
    triggeredRules.push(RULES.lowBlinkRate);
    recommendations.push(RECOMMENDATIONS.lowBlinkRate);
    score += config.scoreWeights.blinkRate;
  }
  if (isShortDistance) {
    triggeredRules.push(RULES.shortDistance);
    recommendations.push(RECOMMENDATIONS.shortDistance);
    score += config.scoreWeights.distance;
  }
  if (isLowAmbientLight) {
    triggeredRules.push(RULES.lowAmbientLight);
    recommendations.push(RECOMMENDATIONS.lowAmbientLight);
    score += config.scoreWeights.ambientLight;
  }
  if (isLongSession) {
    triggeredRules.push(RULES.longSession);
    recommendations.push(RECOMMENDATIONS.longSession);
    score += config.scoreWeights.sessionDuration;
  }

  return { triggeredRules, recommendations, score: Math.min(score, 100), isLowBlinkRate, isShortDistance, isLongSession };
}

/**
 * Evalúa métricas agregadas de la sesión con reglas deterministas y sin efectos secundarios.
 * Nunca accede al DOM, React, MediaPipe ni APIs del navegador.
 *
 * Los valores -1 se tratan como "dato faltante" y no activan ninguna regla.
 */
export function evaluateFatigue(input: FatigueInput, config: FatigueConfig): FatigueOutput {
  if (isInvalidNumber(input.blinkRate) || isInvalidNumber(input.sessionMinutes)) {
    return {
      state: "moderado",
      score: 50,
      triggeredRules: [RULES.invalidInput],
      recommendations: [RECOMMENDATIONS.invalidInput]
    };
  }

  const evaluation = evaluateSignals(input, config);
  const isCritical = evaluation.isLowBlinkRate && evaluation.isShortDistance && evaluation.isLongSession;
  if (isCritical) {
    return {
      state: "critico",
      score: 100,
      triggeredRules: evaluation.triggeredRules,
      recommendations: evaluation.recommendations
    };
  }

  return {
    state: evaluation.triggeredRules.length >= config.moderateVariableCount ? "moderado" : "optimo",
    score: evaluation.score,
    triggeredRules: evaluation.triggeredRules,
    recommendations: evaluation.recommendations
  };
}
