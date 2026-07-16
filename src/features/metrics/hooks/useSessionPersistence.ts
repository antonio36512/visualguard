import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../auth";
import { useSync } from "../context/SyncContext";
import { SupabaseMetricsRepository } from "../services/supabase-metrics-repository";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../../auth/services/supabase-client";

const CLOSE_STATUSES = new Set(["stopped", "error"]);

export function useSessionPersistence(
  cameraStatus: string,
  sessionMinutes: number,
): string | null {
  const { user } = useAuth();
  const { setSessionId } = useSync();
  const [exposedSessionId, setExposedSessionId] = useState<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const creatingRef = useRef(false);
  const repoRef = useRef(new SupabaseMetricsRepository());

  const sessionMinutesRef = useRef(sessionMinutes);
  useEffect(() => {
    sessionMinutesRef.current = sessionMinutes;
  }, [sessionMinutes]);

  const closeSession = useCallback(() => {
    const sid = sessionIdRef.current;
    if (!sid) return;
    const endedAt = new Date().toISOString();
    repoRef.current.endSession(sid, endedAt, sessionMinutesRef.current).catch(() => {});
    setSessionId(null);
    setExposedSessionId(null);
    sessionIdRef.current = null;
  }, [setSessionId]);

  useEffect(() => {
    if (!user) return;

    if (cameraStatus === "tracking" && !sessionIdRef.current && !creatingRef.current) {
      creatingRef.current = true;
      const startedAt = new Date().toISOString();

      repoRef.current.createSession(user.id, startedAt).then((id) => {
        sessionIdRef.current = id;
        setExposedSessionId(id);
        setSessionId(id);
        creatingRef.current = false;
      }).catch(() => {
        creatingRef.current = false;
      });
    }

    if (CLOSE_STATUSES.has(cameraStatus)) {
      closeSession();
    }
  }, [cameraStatus, user, closeSession, setSessionId]);

  useEffect(() => {
    if (!user) return;

    const handleUnload = () => {
      const sid = sessionIdRef.current;
      if (!sid) return;
      if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;

      const endedAt = new Date().toISOString();
      const url = `${SUPABASE_URL}/rest/v1/sessions?id=eq.${sid}`;

      fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
          "Prefer": "return=minimal",
        },
        body: JSON.stringify({ ended_at: endedAt, duration_minutes: sessionMinutesRef.current }),
        keepalive: true,
      }).catch(() => {});
    };

    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      closeSession();
    };
  }, [user, closeSession]);

  return exposedSessionId;
}
