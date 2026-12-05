import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend, ArcElement } from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { Card } from "../../../components/ui";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend, ArcElement);

interface SessionData {
  date: string;
  durationMinutes: number;
  avgBlinkRate: number;
  alertCount: number;
}

interface Props {
  sessions: SessionData[];
}

function token(name: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function chartTheme() {
  const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    reduceMotion,
    tooltip: {
      backgroundColor: token("--color-slate-900", "#0f172a"),
      titleColor: token("--color-slate-50", "#f8fafc"),
      bodyColor: token("--color-slate-300", "#cbd5e1"),
      titleFont: { size: 12, weight: "bold" as const },
      bodyFont: { size: 11 },
      padding: 10,
      cornerRadius: 8,
      displayColors: false,
    },
    axis: {
      ticks: { color: token("--color-slate-400", "#94a3b8"), font: { size: 11 }, maxTicksLimit: 7, autoSkip: true },
      grid: { color: "color-mix(in srgb, " + token("--color-slate-400", "#94a3b8") + " 15%, transparent)" },
    },
    brand: token("--color-brand-500", "#06b6d4"),
    success: token("--color-success-500", "#22c55e"),
    warning: token("--color-warning-500", "#f59e0b"),
  };
}

export function SessionChart({ sessions }: Props) {
  const theme = chartTheme();
  const data = {
    labels: sessions.map((s) => s.date),
    datasets: [
      {
        label: "Minutos activos",
        data: sessions.map((s) => s.durationMinutes),
        backgroundColor: "color-mix(in srgb, " + theme.brand + " 70%, transparent)",
        hoverBackgroundColor: "color-mix(in srgb, " + theme.brand + " 90%, transparent)",
        borderColor: theme.brand,
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 24,
      },
    ],
  };

  return (
    <Card padding="md" className="min-w-0">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Sesiones por día
      </h3>
      <div className="h-44 min-w-0 sm:h-52" role="img" aria-label="Gráfico de barras: minutos de sesión por día">
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: theme.reduceMotion ? false : { duration: 750, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: theme.tooltip },
            scales: {
              x: theme.axis,
              y: { ...theme.axis, beginAtZero: true, title: { display: true, text: "Minutos", color: theme.axis.ticks.color } },
            },
          }}
        />
      </div>
      <ul className="sr-only">
        {sessions.map((s) => <li key={s.date}>{s.date}: {s.durationMinutes} minutos</li>)}
      </ul>
    </Card>
  );
}

export function BlinkRateChart({ sessions }: Props) {
  const theme = chartTheme();
  const data = {
    labels: sessions.map((s) => s.date),
    datasets: [
      {
        label: "Parpadeos/min promedio",
        data: sessions.map((s) => s.avgBlinkRate),
        borderColor: theme.success,
        backgroundColor: "color-mix(in srgb, " + theme.success + " 10%, transparent)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: theme.success,
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  };

  return (
    <Card padding="md" className="min-w-0">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Parpadeo promedio diario
      </h3>
      <div className="h-44 min-w-0 sm:h-52" role="img" aria-label="Gráfico de línea: parpadeos por minuto promedio por día">
        <Line
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: theme.reduceMotion ? false : { duration: 750, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: theme.tooltip },
            scales: {
              x: theme.axis,
              y: { ...theme.axis, beginAtZero: true, title: { display: true, text: "Parpadeos/min", color: theme.axis.ticks.color } },
            },
          }}
        />
      </div>
      <ul className="sr-only">
        {sessions.map((s) => <li key={s.date}>{s.date}: {s.avgBlinkRate} parpadeos por minuto</li>)}
      </ul>
    </Card>
  );
}

export function AlertsChart({ sessions }: Props) {
  const theme = chartTheme();
  const data = {
    labels: sessions.map((s) => s.date),
    datasets: [
      {
        label: "Alertas",
        data: sessions.map((s) => s.alertCount),
        backgroundColor: "color-mix(in srgb, " + theme.warning + " 70%, transparent)",
        hoverBackgroundColor: "color-mix(in srgb, " + theme.warning + " 90%, transparent)",
        borderColor: theme.warning,
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 24,
      },
    ],
  };

  return (
    <Card padding="md" className="min-w-0">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Alertas por día
      </h3>
      <div className="h-44 min-w-0 sm:h-52" role="img" aria-label="Gráfico de barras: alertas por día">
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: theme.reduceMotion ? false : { duration: 750, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: theme.tooltip },
            scales: {
              x: theme.axis,
              y: { ...theme.axis, beginAtZero: true, ticks: { ...theme.axis.ticks, stepSize: 1 } },
            },
          }}
        />
      </div>
      <ul className="sr-only">
        {sessions.map((s) => <li key={s.date}>{s.date}: {s.alertCount} alertas</li>)}
      </ul>
    </Card>
  );
}
