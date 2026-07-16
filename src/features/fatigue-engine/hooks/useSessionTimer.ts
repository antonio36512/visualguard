import { useEffect, useRef, useState } from "react";

export function useSessionTimer(isTracking: boolean): { sessionMinutes: number } {
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const accRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    if (isTracking) {
      lastTickRef.current = performance.now();
    } else {
      lastTickRef.current = null;
    }
  }, [isTracking]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isTracking || lastTickRef.current === null) return;

      const now = performance.now();
      const delta = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      accRef.current += delta;
      setSessionMinutes(accRef.current / 60);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTracking]);

  return { sessionMinutes };
}
