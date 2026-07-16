import { Card, Button } from "../../../components/ui";

interface Props {
  phase: "waitingForFace" | "counting" | "failed";
  countdown: number;
  progress: number;
  faceDetected: boolean;
  onRetry?: () => void;
}

export function CalibrationGuide({ phase, countdown, progress, faceDetected, onRetry }: Props) {
  if (phase === "failed") {
    return (
      <Card variant="elevated" padding="lg" className="border-danger-200 bg-danger-50 dark:border-danger-500/20 dark:bg-danger-500/5">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-100 dark:bg-danger-500/20">
            <svg className="h-6 w-6 text-danger-600 dark:text-danger-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-danger-800 dark:text-danger-300">
            Calibración fallida
          </h2>
          <p className="text-sm text-danger-700 dark:text-danger-400">
            No se detectó tu rostro durante la calibración. Asegúrate de estar bien iluminado y frente a la cámara.
          </p>
          {onRetry && (
            <Button variant="primary" onClick={onRetry}>
              Reintentar calibración
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="lg" className="border-brand-200 bg-brand-50 dark:border-brand-500/20 dark:bg-brand-500/5">
      <div className="space-y-4 text-center">
        <h2 className="text-lg font-semibold text-brand-800 dark:text-brand-300">
          Calibración facial
        </h2>
        <p className="text-sm text-brand-700 dark:text-brand-400">
          Colócate a aproximadamente <strong>50 cm</strong> de la pantalla, mirando
          directamente a la cámara.
        </p>

        {phase === "waitingForFace" && !faceDetected && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-warning-600 dark:text-warning-400">
              Buscando tu rostro...
            </p>
            <p className="text-xs text-brand-600 dark:text-brand-500">
              Asegúrate de estar bien iluminado y encuadrado en la cámara.
            </p>
          </div>
        )}

        {phase === "waitingForFace" && faceDetected && (
          <p className="text-sm font-medium text-success-600 dark:text-success-400">
            Rostro detectado. Iniciando calibración...
          </p>
        )}

        {phase === "counting" && !faceDetected && (
          <p className="text-sm font-medium text-warning-600 dark:text-warning-400">
            Rostro perdido. Intenta mantenerte quieto.
          </p>
        )}

        {phase === "counting" && (
          <div className="flex items-center justify-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-brand-200 dark:bg-brand-500/20">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-1000 ease-linear dark:bg-brand-400"
                style={{ width: `${(1 - progress) * 100}%` }}
              />
            </div>
            <span className="min-w-[3ch] text-right text-2xl font-bold font-mono tabular-nums text-brand-800 dark:text-brand-300">
              {countdown}
            </span>
          </div>
        )}

        {phase === "counting" && (
          <p className="text-xs text-brand-600 dark:text-brand-500">
            No te muevas durante la calibración.
          </p>
        )}
      </div>
    </Card>
  );
}
