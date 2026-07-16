import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth";
import { SessionChart, BlinkRateChart, AlertsChart } from "../components/Charts";
import { SupabaseMetricsRepository } from "../../metrics/services/supabase-metrics-repository";
import { logError } from "../../../utils/log-error";
import { Skeleton, Button } from "../../../components/ui";

interface SessionData {
  date: string;
  durationMinutes: number;
  avgBlinkRate: number;
  alertCount: number;
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Skeleton variant="card" className="h-64" />
      <Skeleton variant="card" className="h-64" />
      <div className="sm:col-span-2">
        <Skeleton variant="card" className="h-64" />
      </div>
    </div>
  );
}

export function DashboardPage(): React.JSX.Element {
  const { user, configured } = useAuth();
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!configured || !user) {
      setLoading(false);
      return;
    }

    const repo = new SupabaseMetricsRepository();
    repo.getSessions(user.id, 14)
      .then(async (records) => {
        const data: SessionData[] = [];
        for (const session of records) {
          const aggregates = await repo.getAggregates(session.id);
          const avgBlinkRate = aggregates.length > 0
            ? aggregates.reduce((a, b) => a + b.blink_rate, 0) / aggregates.length
            : 0;
          const alertCount = aggregates.reduce(
            (a, b) => a + (Array.isArray(b.triggered_rules) ? b.triggered_rules.length : 0),
            0,
          );
          data.push({
            date: new Date(session.started_at).toLocaleDateString("es", { day: "2-digit", month: "short" }),
            durationMinutes: session.duration_minutes,
            avgBlinkRate: Math.round(avgBlinkRate),
            alertCount,
          });
        }
        setSessions(data.reverse());
      })
      .catch((err) => {
        logError("DashboardPage.load", err);
      })
      .finally(() => setLoading(false));
  }, [configured, user]);

  if (!configured) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Supabase no está configurado. Configura las variables de entorno para ver el historial.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Historial de sesiones y métricas de fatiga visual.
      </p>

      {loading && (
        <div className="mt-8">
          <DashboardSkeleton />
        </div>
      )}

      {!loading && sessions.length === 0 && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 dark:border-slate-700">
          <svg className="mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25a2.25 2.25 0 01-2.25-2.25v-2.25z" />
          </svg>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            No hay sesiones registradas
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Inicia una sesión de cámara para comenzar a acumular datos.
          </p>
          <Link to="/" className="mt-4">
            <Button variant="primary" size="sm">Ir al monitor</Button>
          </Link>
        </div>
      )}

      {!loading && sessions.length > 0 && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <SessionChart sessions={sessions} />
          <BlinkRateChart sessions={sessions} />
          <div className="sm:col-span-2">
            <AlertsChart sessions={sessions} />
          </div>
        </div>
      )}
    </main>
  );
}
