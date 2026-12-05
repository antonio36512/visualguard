import { useSync } from "../context/SyncContext";

export function SyncStatus(): React.JSX.Element {
  const { syncState, pending } = useSync();

  const configs = {
    idle: { color: "text-success-500", label: "Sincronizado", showPending: false },
    syncing: { color: "text-sky-500", label: "Sincronizando…", showPending: true },
    failed: { color: "text-danger-500", label: "Error de sincronización", showPending: true },
  } as const;

  const cfg = configs[syncState];

  return (
    <div className={`flex items-center gap-1.5 text-xs ${cfg.color}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${syncState === "syncing" ? "animate-pulse" : ""}`}
        style={{ backgroundColor: "currentColor" }}
      />
      <span>{cfg.label}</span>
      {cfg.showPending && pending > 0 && (
        <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600 dark:bg-white/10 dark:text-slate-300">
          {pending} pendientes
        </span>
      )}
    </div>
  );
}
