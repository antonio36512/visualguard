import { useSync } from "../context/SyncContext";

export function SyncStatus(): React.JSX.Element {
  const { syncState, pending } = useSync();

  const configs = {
    idle: { color: "text-green-500", label: "Sincronizado", showPending: false },
    syncing: { color: "text-blue-500", label: "Sincronizando…", showPending: true },
    failed: { color: "text-red-500", label: "Error de sincronización", showPending: true },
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
        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">
          {pending} pendientes
        </span>
      )}
    </div>
  );
}
