import type { FatigueOutput } from "../../../types/fatigue";

interface Props {
  output: FatigueOutput;
}

export function AlertList({ output }: Props) {
  if (output.recommendations.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Alertas activas
      </h3>
      <ul className="space-y-2">
        {output.recommendations.map((rec, i) => (
          <li
            key={i}
            className="animate-slide-in-right rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 dark:border-warning-500/20 dark:bg-warning-500/10 dark:text-warning-400"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {rec}
          </li>
        ))}
      </ul>
    </div>
  );
}
