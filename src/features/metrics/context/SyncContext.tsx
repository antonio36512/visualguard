import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "../../auth";
import { isSupabaseConfigured } from "../../auth/services/supabase-client";
import { peekAggregates, removeAggregates, pendingCount } from "../../../utils/metrics-buffer";
import { SupabaseMetricsRepository } from "../services/supabase-metrics-repository";
import { logError } from "../../../utils/log-error";

export type SyncState = "idle" | "syncing" | "failed";

export interface SyncContextType {
  syncState: SyncState;
  pending: number;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  flush: () => Promise<void>;
}

export const SyncContext = createContext<SyncContextType | null>(null);

const SYNC_INTERVAL_MS = 5 * 60 * 1000;

export function SyncProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { user } = useAuth();
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [pending, setPending] = useState(pendingCount());
  const sessionIdRef = useRef<string | null>(null);
  const repoRef = useRef(new SupabaseMetricsRepository());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const setSessionId = useCallback((id: string | null) => {
    sessionIdRef.current = id;
  }, []);

  const flush = useCallback(async () => {
    if (!user || !isSupabaseConfigured()) return;

    const sid = sessionIdRef.current;
    if (!sid) return;

    const entries = peekAggregates();
    if (entries.length === 0) return;

    setSyncState("syncing");
    const confirmedIds: string[] = [];

    try {
      for (const entry of entries) {
        try {
          await repoRef.current.saveAggregate(sid, user.id, {
            blink_rate: entry.blinkRate,
            distance_cm: entry.distance,
            ambient_light: entry.luma,
            score: entry.score,
            state: entry.state,
            triggered_rules: entry.triggeredRules,
            timestamp: entry.timestamp,
          });
          confirmedIds.push(entry.id);
        } catch (err) {
          logError("SyncProvider.flush.entry", err);
          break;
        }
      }
      removeAggregates(confirmedIds);
      setSyncState("idle");
    } catch (err) {
      logError("SyncProvider.flush", err);
      setSyncState("failed");
    }
    setPending(pendingCount());
  }, [user]);

  useEffect(() => {
    if (!user) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      flush();
    }, SYNC_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [user, flush]);

  useEffect(() => {
    setPending(pendingCount());
  }, []);

  useEffect(() => {
    const handler = () => setPending(pendingCount());
    window.addEventListener("vg_metrics_queued", handler);
    return () => window.removeEventListener("vg_metrics_queued", handler);
  }, []);

  return (
    <SyncContext.Provider value={{ syncState, pending, sessionId: sessionIdRef.current, setSessionId, flush }}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSync(): SyncContextType {
  const ctx = useContext(SyncContext);
  if (!ctx) {
    throw new Error("useSync must be used within a SyncProvider");
  }
  return ctx;
}
