interface PipPlaceholderProps {
  onExitPip: () => void;
}

export function PipPlaceholder({ onExitPip }: PipPlaceholderProps) {
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
      <svg
        className="h-12 w-12 text-slate-400 dark:text-slate-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25"
        />
      </svg>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Transmitiendo en modo flotante
        </p>
        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
          El video sigue activo en la ventana flotante
        </p>
      </div>
      <button
        type="button"
        onClick={onExitPip}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 active:scale-[0.98] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h6v6M4 4l6 6M20 4h-6v6M20 4l-6 6M4 20h6v-6M4 20l6-6M20 20h-6v-6M20 20l-6-6" />
        </svg>
        Salir del modo flotante
      </button>
    </div>
  );
}
