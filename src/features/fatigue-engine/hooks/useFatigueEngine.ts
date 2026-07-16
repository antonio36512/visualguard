import { useCallback, useEffect, useRef, useState } from "react";
import { evaluateFatigue } from "../services/evaluate-fatigue";
import { MISSING_DATA_SENTINEL, type FatigueConfig, type FatigueOutput } from "../../../types/fatigue";
import type { FrameAnalysis } from "../../face-analysis/services/frame-analysis";
import { useSessionTimer } from "./useSessionTimer";
import { enqueueAggregate } from "../../../utils/metrics-buffer";

const EVALUATION_INTERVAL_MS = 60_000;

export type SyncState = "idle" | "syncing" | "failed";

interface UseFatigueEngineReturn {
  fatigue: FatigueOutput | null;
  sessionMinutes: number;
  currentBlinkRate: number;
  currentDistance: number | null;
  currentLuma: number | null;
  syncState: SyncState;
  forceEvaluate: () => void;
}

export function useFatigueEngine(
  analysis: FrameAnalysis | null,
  cameraState: { status: string },
  config: FatigueConfig,
  getBlinkRate: () => number,
  resetBlinkCount: () => void,
  sessionId: string | null = null,
  externalSessionMinutes?: number,
): UseFatigueEngineReturn {
  const [fatigue, setFatigue] = useState<FatigueOutput | null>(null);
  const [currentBlinkRate, setCurrentBlinkRate] = useState(0);
  const [currentDistance, setCurrentDistance] = useState<number | null>(null);
  const [currentLuma, setCurrentLuma] = useState<number | null>(null);
  const [syncState] = useState<SyncState>("idle");

  const { sessionMinutes: internalSessionMinutes } = useSessionTimer(cameraState.status === "tracking");
  const effectiveSessionMinutes = externalSessionMinutes ?? internalSessionMinutes;

  const sessionMinutesRef = useRef(effectiveSessionMinutes);
  useEffect(() => {
    sessionMinutesRef.current = effectiveSessionMinutes;
  }, [effectiveSessionMinutes]);

  const sessionIdRef = useRef<string | null>(null);
  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  const distanceSamples = useRef<number[]>([]);
  const lumaSamples = useRef<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fatigueRef = useRef<FatigueOutput | null>(null);

  const runEvaluation = useCallback(() => {
    const blinkRate = getBlinkRate();
    resetBlinkCount();

    const distValues = distanceSamples.current;
    const avgDistance = distValues.length > 0
      ? distValues.reduce((a, b) => a + b, 0) / distValues.length
      : MISSING_DATA_SENTINEL;
    distanceSamples.current = [];

    const lumaValues = lumaSamples.current;
    const avgLuma = lumaValues.length > 0
      ? lumaValues.reduce((a, b) => a + b, 0) / lumaValues.length
      : MISSING_DATA_SENTINEL;
    lumaSamples.current = [];

    setCurrentBlinkRate(blinkRate);
    setCurrentDistance(avgDistance > 0 ? avgDistance : null);
    setCurrentLuma(avgLuma > 0 ? avgLuma : null);

    const result = evaluateFatigue(
      {
        blinkRate,
        estimatedDistance: avgDistance,
        ambientLight: avgLuma,
        sessionMinutes: Math.max(1, Math.round(sessionMinutesRef.current)),
      },
      config,
    );

    fatigueRef.current = result;
    setFatigue(result);

    const sid = sessionIdRef.current;
    if (sid) {
      enqueueAggregate(sid, {
        blinkRate,
        distance: avgDistance > 0 ? avgDistance : 0,
        luma: avgLuma > 0 ? avgLuma : 0,
        sessionMinutes: Math.max(1, Math.round(sessionMinutesRef.current)),
        score: result.score,
        state: result.state,
        triggeredRules: result.triggeredRules,
        timestamp: new Date().toISOString(),
      });
    }
  }, [config, getBlinkRate, resetBlinkCount]);

  useEffect(() => {
    if (cameraState.status !== "tracking") {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(runEvaluation, EVALUATION_INTERVAL_MS);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [runEvaluation, cameraState.status]);

  useEffect(() => {
    if (!analysis || !analysis.faceDetected) return;

    if (analysis.distanceCm !== null) {
      distanceSamples.current.push(analysis.distanceCm);
    }

    if (analysis.luma !== null) {
      lumaSamples.current.push(analysis.luma);
    }
  }, [analysis]);

  const forceEvaluate = useCallback(() => {
    runEvaluation();
  }, [runEvaluation]);

  return {
    fatigue,
    sessionMinutes: effectiveSessionMinutes,
    currentBlinkRate,
    currentDistance,
    currentLuma,
    syncState,
    forceEvaluate,
  };
}
