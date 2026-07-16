import { usePwaInstall } from "../../hooks/usePwaInstall";

export function InstallButton() {
  const { canInstall, installed, install } = usePwaInstall();

  if (installed || !canInstall) return null;

  return (
    <button
      type="button"
      onClick={install}
      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
      style={{ backgroundColor: "#0f172a" }}
    >
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      Instalar app
    </button>
  );
}
