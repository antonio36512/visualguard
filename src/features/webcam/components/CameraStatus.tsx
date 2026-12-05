import type { CameraState } from "../../../types/guards";

interface Props {
  state: CameraState;
  autoPaused?: boolean;
}

interface StatusConfig {
  label: string;
  hint?: string;
  variant: "danger" | "warning" | "info";
  icon: React.JSX.Element;
}

const STATUS_CONFIG: Record<string, StatusConfig> = {
  permissionDenied: {
    label: "Permiso de cámara denegado",
    hint: "Abre el ícono de cámara en la barra del navegador, permite el acceso y vuelve a intentar.",
    variant: "danger",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
      </svg>
    ),
  },
  cameraUnavailable: {
    label: "No se encontró ninguna cámara",
    hint: "Conecta una cámara o comprueba que otra aplicación no la esté usando.",
    variant: "warning",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  paused: {
    label: "Cámara en pausa",
    variant: "warning",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  error: {
    label: "Error en la cámara",
    variant: "danger",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    ),
  },
  stopped: {
    label: "Cámara apagada",
    variant: "info",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
      </svg>
    ),
  },
  noFaceDetected: {
    label: "No se detecta tu rostro. La cámara sigue activa.",
    variant: "warning",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  multipleFacesDetected: {
    label: "Se detecta más de un rostro.",
    variant: "warning",
    icon: (
      <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
};

const VARIANT_CLASSES = {
  danger: "border-danger-200 bg-danger-50 text-danger-700 dark:border-danger-500/20 dark:bg-danger-500/10 dark:text-danger-400",
  warning: "border-warning-200 bg-warning-50 text-warning-700 dark:border-warning-500/20 dark:bg-warning-500/10 dark:text-warning-400",
  info: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-400",
};

export function CameraStatus({ state, autoPaused = false }: Props) {
  if (state.status === "tracking" || state.status === "calibrating" || state.status === "loading") {
    return null;
  }

  if (autoPaused && state.status === "paused") {
    return (
      <div role="status" aria-live="polite" className={`animate-slide-in-up rounded-xl border px-4 py-3 text-sm font-medium ${VARIANT_CLASSES.warning}`}>
        <div className="flex items-start gap-3">
          <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-medium">Pausamos tu sesión por inactividad</p>
            <p className="mt-0.5 text-warning-600 dark:text-warning-400">Reanuda para seguir monitoreando tu fatiga visual.</p>
          </div>
        </div>
      </div>
    );
  }

  if (autoPaused && state.status === "stopped") {
    return (
      <div role="status" aria-live="polite" className={`animate-slide-in-up rounded-xl border px-4 py-3 text-sm font-medium ${VARIANT_CLASSES.info}`}>
        <div className="flex items-start gap-3">
          <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-medium">Cerramos la cámara tras 5 minutos sin actividad</p>
            <p className="mt-0.5 text-sky-600 dark:text-sky-400">Inicia una nueva sesión cuando quieras retomar.</p>
          </div>
        </div>
      </div>
    );
  }

  const config = STATUS_CONFIG[state.status];
  if (!config) return null;

  const live = config.variant === "info" ? { role: "status" as const, "aria-live": "polite" as const } : { role: "alert" as const };

  return (
    <div
      {...live}
      className={`animate-slide-in-up rounded-xl border px-4 py-3 text-sm font-medium ${VARIANT_CLASSES[config.variant]}`}
    >
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 ${config.variant === "danger" ? "text-danger-600 dark:text-danger-400" : config.variant === "warning" ? "text-warning-600 dark:text-warning-400" : "text-sky-600 dark:text-sky-400"}`}>
          {config.icon}
        </span>
        <div>
          <p className="font-medium">{config.label}</p>
          {config.hint && <p className="mt-0.5 text-xs opacity-80">{config.hint}</p>}
          {state.status === "error" && (
            <p className="mt-0.5 text-xs opacity-80">
              No pudimos iniciar la cámara. Comprueba los permisos del navegador y vuelve a intentar.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
