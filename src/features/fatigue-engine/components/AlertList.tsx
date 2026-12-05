import { useState } from "react";
import type { FatigueOutput } from "../../../types/fatigue";

interface Props {
  output: FatigueOutput;
}

export function AlertList({ output }: Props) {
  const [dismissedSignature, setDismissedSignature] = useState<string | null>(null);
  const signature = output.recommendations.join("|");

  if (output.recommendations.length === 0) return null;
  if (dismissedSignature === signature) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Alertas activas
        </h3>
        <button
          type="button"
          onClick={() => setDismissedSignature(signature)}
          className="inline-flex min-h-11 items-center rounded px-2 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          Entendido
        </button>
      </div>
      <ul className="space-y-2">
        {output.recommendations.map((rec, i) => (
          <li
            key={`${signature}-${i}`}
            className="animate-slide-in-right rounded-xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700 transition-all duration-200 dark:border-warning-500/20 dark:bg-warning-500/10 dark:text-warning-400"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {rec}
          </li>
        ))}
      </ul>
    </div>
  );
}
