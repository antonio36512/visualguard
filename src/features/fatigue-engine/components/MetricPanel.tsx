import { Card } from "../../../components/ui";
import { FATIGUE_CONFIG } from "../../../config/fatigue";

interface Props {
  blinkRate: number;
  distance: number | null;
  luma: number | null;
  sessionMinutes: number;
}

function valueStatus(value: number, thresholds: { bad: number; warning: number }): "good" | "warning" | "bad" {
  if (value < thresholds.bad) return "bad";
  if (value < thresholds.warning) return "warning";
  return "good";
}

function inverseStatus(value: number, thresholds: { bad: number; warning: number }): "good" | "warning" | "bad" {
  if (value > thresholds.bad) return "bad";
  if (value > thresholds.warning) return "warning";
  return "good";
}

const STATUS_COLORS: Record<string, { icon: string; text: string; darkText: string }> = {
  good: { icon: "bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-500", text: "text-success-700", darkText: "dark:text-success-400" },
  warning: { icon: "bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-500", text: "text-warning-700", darkText: "dark:text-warning-400" },
  bad: { icon: "bg-danger-50 text-danger-600 dark:bg-danger-500/10 dark:text-danger-500", text: "text-danger-700", darkText: "dark:text-danger-400" },
};

function lumaLabel(value: number | null): string {
  if (value === null) return "—";
  if (value < 30) return "Baja";
  if (value < FATIGUE_CONFIG.minAmbientLightLuma) return "Tenue";
  return "Buena";
}

function lumaSecondary(value: number | null): string {
  if (value === null) return "Sin datos de cámara";
  if (value < 30) return "Ambiente oscuro";
  if (value < FATIGUE_CONFIG.minAmbientLightLuma) return "Luz insuficiente";
  return "Luz suficiente";
}

function MetricCard({ label, value, unit, secondary, icon, status, hint }: { label: string; value: string; unit?: string; secondary?: string; icon: React.JSX.Element; status?: "good" | "warning" | "bad"; hint: string }) {
  const colors = status ? STATUS_COLORS[status] : null;

  return (
    <Card padding="none" className="relative animate-fade-in px-4 py-3">
      <details className="group absolute right-1 top-1">
        <summary className="inline-flex h-11 w-11 list-none cursor-pointer items-center justify-center rounded text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:hover:text-slate-300" aria-label={`Información sobre ${label.toLowerCase()}`}>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
          </svg>
        </summary>
        <p className="absolute right-0 top-10 z-10 w-52 rounded-lg border border-slate-200 bg-white p-2 text-xs leading-relaxed text-slate-600 shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">{hint}</p>
      </details>

      <div className="flex items-start gap-3 pr-6">
        <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 ${colors ? colors.icon : "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400"}`}>
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase leading-4 tracking-wider text-slate-400 dark:text-slate-500">
            {label}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <p className={`text-xl font-bold font-mono tabular-nums leading-none transition-colors duration-300 ${colors ? `${colors.text} ${colors.darkText}` : "text-slate-950 dark:text-white"}`}>
              {value}
              {unit && <span className="ml-1 text-sm font-normal text-slate-400 dark:text-slate-500">{unit}</span>}
            </p>
            {secondary && <p className="text-xs leading-snug text-slate-500 dark:text-slate-400">{secondary}</p>}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function MetricPanel({ blinkRate, distance, luma, sessionMinutes }: Props) {
  const h = Math.floor(sessionMinutes / 60);
  const m = Math.round(sessionMinutes % 60);
  const sessionLabel = h > 0 ? `${h}h ${m}m` : `${m} min`;

  return (
    <div className="grid grid-cols-2 gap-3">
      <MetricCard
        label="Parpadeos/min"
        value={String(blinkRate)}
        secondary={blinkRate < FATIGUE_CONFIG.minBlinkRate ? "Por debajo del rango" : "Dentro del rango"}
        status={valueStatus(blinkRate, { bad: 7, warning: FATIGUE_CONFIG.minBlinkRate })}
        hint={`Objetivo: ${FATIGUE_CONFIG.minBlinkRate} o más por minuto. Menos puede indicar fatiga visual.`}
        icon={
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        }
      />
      <MetricCard
        label="Distancia"
        value={distance !== null ? String(Math.round(distance)) : "—"}
        unit={distance !== null ? "cm" : undefined}
        secondary={distance !== null ? (distance < FATIGUE_CONFIG.distanceThresholdCm ? "Muy cerca" : "Distancia cómoda") : "Sin datos de rostro"}
        status={distance !== null ? valueStatus(distance, { bad: 25, warning: FATIGUE_CONFIG.distanceThresholdCm }) : undefined}
        hint={`Objetivo: ${FATIGUE_CONFIG.distanceThresholdCm} cm o más entre rostro y pantalla.`}
        icon={
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7l4-4m0 0l4 4m-4-4v18m-6-4h12" />
          </svg>
        }
      />
      <MetricCard
        label="Luz ambiente"
        value={lumaLabel(luma)}
        secondary={lumaSecondary(luma)}
        status={luma !== null ? valueStatus(luma, { bad: 30, warning: FATIGUE_CONFIG.minAmbientLightLuma }) : undefined}
        hint={`Objetivo: índice ${FATIGUE_CONFIG.minAmbientLightLuma} o más. Valor actual: ${luma !== null ? Math.round(luma) : "sin datos"} / 255.`}
        icon={
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        }
      />
      <MetricCard
        label="Sesión"
        value={sessionLabel}
        secondary={sessionMinutes > FATIGUE_CONFIG.criticalSessionMinutes ? "Conviene hacer pausa" : "Tiempo recomendado"}
        status={inverseStatus(sessionMinutes, { bad: 120, warning: FATIGUE_CONFIG.criticalSessionMinutes })}
        hint={`Aviso a partir de ${FATIGUE_CONFIG.criticalSessionMinutes} min continuos. Considera una pausa.`}
        icon={
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    </div>
  );
}
