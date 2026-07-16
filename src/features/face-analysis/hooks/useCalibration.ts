import { useCallback, useEffect, useRef, useState } from "react";

type CalibrationPhase = "idle" | "waitingForFace" | "counting" | "done" | "failed";

const CALIBRATION_SECONDS = 10;
const IPD_SAMPLE_COUNT = 50;

interface UseCalibrationReturn {
  phase: CalibrationPhase;
  countdown: number;
  progress: number;
  start: () => void;
  waitForFace: () => void;
  reset: () => void;
  addSample: (ipd: number) => void;
  referenceIpd: number | null;
}

export function useCalibration(): UseCalibrationReturn {
  const [phase, setPhase] = useState<CalibrationPhase>("idle");
  const [countdown, setCountdown] = useState(CALIBRATION_SECONDS);
  const [referenceIpd, setReferenceIpd] = useState<number | null>(null);
  const samples = useRef<number[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseRef = useRef<CalibrationPhase>("idle");

  // Keep phaseRef in sync
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase("counting");

    let remaining = CALIBRATION_SECONDS;
    timerRef.current = setInterval(() => {
      remaining--;
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;

        const ipdSamples = samples.current;
        if (ipdSamples.length > 0) {
          const avg = ipdSamples.reduce((a, b) => a + b, 0) / ipdSamples.length;
          setReferenceIpd(avg);
          setPhase("done");
        } else {
          setPhase("failed");
        }
        setCountdown(0);
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  }, []);

  const start = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    samples.current = [];
    setReferenceIpd(null);
    setPhase("idle");
    setCountdown(CALIBRATION_SECONDS);
  }, []);

  const waitForFace = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    samples.current = [];
    setReferenceIpd(null);
    setPhase("waitingForFace");
    setCountdown(CALIBRATION_SECONDS);
  }, []);

  const reset = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    samples.current = [];
    setReferenceIpd(null);
    setPhase("idle");
    setCountdown(CALIBRATION_SECONDS);
  }, []);

  const addSample = useCallback((ipd: number) => {
    if (ipd <= 0) return;
    if (samples.current.length >= IPD_SAMPLE_COUNT) return;

    samples.current.push(ipd);

    if (phaseRef.current === "waitingForFace") {
      startCountdown();
    }
  }, [startCountdown]);

  return { phase, countdown, progress: countdown / CALIBRATION_SECONDS, start, waitForFace, reset, addSample, referenceIpd };
}
