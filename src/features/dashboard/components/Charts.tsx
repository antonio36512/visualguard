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

const TOOLTIP_STYLE = {
  backgroundColor: "#0f172a",
  titleColor: "#f8fafc",
  bodyColor: "#cbd5e1",
  titleFont: { size: 12, weight: "bold" as const },
  bodyFont: { size: 11 },
  padding: 10,
  cornerRadius: 8,
  displayColors: false,
};

const GRID_COLOR = "rgba(148, 163, 184, 0.1)";

const AXIS_STYLE = {
  ticks: { color: "#94a3b8", font: { size: 11 } },
  grid: { color: GRID_COLOR },
};

export function SessionChart({ sessions }: Props) {
  const data = {
    labels: sessions.map((s) => s.date),
    datasets: [
      {
        label: "Minutos activos",
        data: sessions.map((s) => s.durationMinutes),
        backgroundColor: "rgba(6, 182, 212, 0.7)",
        hoverBackgroundColor: "rgba(6, 182, 212, 0.9)",
        borderColor: "rgb(6, 182, 212)",
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 24,
      },
    ],
  };

  return (
    <Card padding="md">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Sesiones por día
      </h3>
      <div className="h-48">
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 750, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: TOOLTIP_STYLE },
            scales: {
              x: AXIS_STYLE,
              y: { ...AXIS_STYLE, beginAtZero: true, title: { display: true, text: "Minutos", color: "#94a3b8" } },
            },
          }}
        />
      </div>
    </Card>
  );
}

export function BlinkRateChart({ sessions }: Props) {
  const data = {
    labels: sessions.map((s) => s.date),
    datasets: [
      {
        label: "Parpadeos/min promedio",
        data: sessions.map((s) => s.avgBlinkRate),
        borderColor: "rgb(34, 197, 94)",
        backgroundColor: "rgba(34, 197, 94, 0.08)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgb(34, 197, 94)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <Card padding="md">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Parpadeo promedio diario
      </h3>
      <div className="h-48">
        <Line
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 750, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: TOOLTIP_STYLE },
            scales: {
              x: AXIS_STYLE,
              y: { ...AXIS_STYLE, beginAtZero: true, title: { display: true, text: "Parpadeos/min", color: "#94a3b8" } },
            },
          }}
        />
      </div>
    </Card>
  );
}

export function AlertsChart({ sessions }: Props) {
  const data = {
    labels: sessions.map((s) => s.date),
    datasets: [
      {
        label: "Alertas",
        data: sessions.map((s) => s.alertCount),
        backgroundColor: "rgba(249, 115, 22, 0.7)",
        hoverBackgroundColor: "rgba(249, 115, 22, 0.9)",
        borderColor: "rgb(249, 115, 22)",
        borderWidth: 1,
        borderRadius: 6,
        barThickness: 24,
      },
    ],
  };

  return (
    <Card padding="md">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Alertas por día
      </h3>
      <div className="h-48">
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 750, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: TOOLTIP_STYLE },
            scales: {
              x: AXIS_STYLE,
              y: { ...AXIS_STYLE, beginAtZero: true, ticks: { ...AXIS_STYLE.ticks, stepSize: 1 } },
            },
          }}
        />
      </div>
    </Card>
  );
}
