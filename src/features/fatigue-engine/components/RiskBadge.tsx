import type { FatigueState } from "../../../types/fatigue";

interface Props {
  state: FatigueState;
}

const CONFIG: Record<FatigueState, { label: string; desc: string; icon: React.JSX.Element; container: string; bg: string }> = {
  optimo: {
    label: "Óptimo",
    desc: "Sin signos de fatiga",
    container: "border-success-200 bg-success-50 dark:border-success-500/20 dark:bg-success-500/10",
    bg: "bg-success-500",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    ),
  },
  moderado: {
    label: "Moderado",
    desc: "Posible fatiga visual",
    container: "border-warning-200 bg-warning-50 dark:border-warning-500/20 dark:bg-warning-500/10",
    bg: "bg-warning-500",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    ),
  },
  critico: {
    label: "Crítico",
    desc: "Fatiga visual detectada",
    container: "border-danger-200 bg-danger-50 dark:border-danger-500/20 dark:bg-danger-500/10",
    bg: "bg-danger-500",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    ),
  },
};

export function RiskBadge({ state }: Props) {
  const c = CONFIG[state];
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2 transition-colors duration-300 ${c.container}`}>
      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${c.bg}`}>
        {c.icon}
      </span>
      <div>
        <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">{c.label}</p>
        <p className="text-xs leading-tight text-slate-500 dark:text-slate-400">{c.desc}</p>
      </div>
    </div>
  );
}
