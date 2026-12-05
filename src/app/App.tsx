import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ErrorBoundary } from "./ErrorBoundary";
import { Header } from "./Header";
import { CameraPreview, CameraStatus, PipPlaceholder, CameraProvider, useCameraContext } from "../features/webcam";
import { AuthProvider, AuthPage, useAuth } from "../features/auth";
import { DashboardPage } from "../features/dashboard";
import { AboutPage } from "../features/about/pages/AboutPage";
import { CalibrationGuide, LandmarkOverlay } from "../features/face-analysis";
import { RiskBadge, AlertList, MetricPanel } from "../features/fatigue-engine";
import { SyncProvider } from "../features/metrics/context/SyncContext";
import { Button } from "../components/ui";

function LiveIndicator() {
  return (
    <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
      <span className="h-1.5 w-1.5 rounded-full bg-danger-500 animate-pulse-soft" />
      EN VIVO
    </span>
  );
}

const ACTIVE_BUTTONS = new Set([
  "tracking",
  "calibrating",
  "noFaceDetected",
  "multipleFacesDetected",
]);

function CameraControls({ status, onPause, onResume, onStop, onRetry, isPipSupported, isPipActive, onEnterPip, onExitPip }: {
  status: string;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onRetry: () => void;
  isPipSupported: boolean;
  isPipActive: boolean;
  onEnterPip: () => void;
  onExitPip: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {ACTIVE_BUTTONS.has(status) && (
        <>
          <Button variant="outline" onClick={onPause} icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }>
            Pausar
          </Button>
          {isPipSupported && !isPipActive && (
            <Button variant="outline" onClick={onEnterPip} icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h6v6M4 4l6 6M20 4h-6v6M20 4l-6 6M4 20h6v-6M4 20l6-6M20 20h-6v-6M20 20l-6-6" />
              </svg>
            }>
              Modo flotante
            </Button>
          )}
          {isPipActive && (
            <Button variant="outline" onClick={onExitPip} icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h6v6M4 4l6 6M20 4h-6v6M20 4l-6 6M4 20h6v-6M4 20l6-6M20 20h-6v-6M20 20l-6-6" />
              </svg>
            }>
              Salir flotante
            </Button>
          )}
          <Button variant="danger" onClick={onStop} icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
          }>
            Detener
          </Button>
        </>
      )}
      {status === "paused" && (
        <>
          <Button variant="primary" onClick={onResume} icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }>
            Reanudar
          </Button>
          <Button variant="danger" onClick={onStop}>Detener</Button>
        </>
      )}
      {status === "loading" && (
        <Button disabled loading aria-busy="true">Iniciando…</Button>
      )}
      {(status === "permissionDenied" || status === "cameraUnavailable" || status === "error" || status === "stopped") && (
        <Button variant="primary" onClick={onRetry} icon={
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }>
          {status === "stopped" ? "Iniciar" : "Reintentar"}
        </Button>
      )}
    </div>
  );
}

const ACTIVE_DISPLAY = new Set([
  "tracking",
  "calibrating",
  "noFaceDetected",
  "multipleFacesDetected",
]);

function HomePageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-8 w-64 animate-shimmer rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-96 animate-shimmer rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-10 w-28 animate-shimmer rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="aspect-video animate-shimmer rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 animate-shimmer rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    </div>
  );
}

function HomePage(): React.JSX.Element {
  const {
    state, stream, start, stop, pause, resume,
    analysis, calibration, retryCalibration,
    fatigue, currentBlinkRate, currentDistance, currentLuma,
    sessionMinutes, autoPaused,
    isPipSupported, isPipActive, enterPip, exitPip,
  } = useCameraContext();

  const [showLandmarks, setShowLandmarks] = useState(false);
  const isTracking = state.status === "tracking";
  const showCamera = ACTIVE_DISPLAY.has(state.status);
  if (state.status === "loading" && !stream) {
    return <HomePageSkeleton />;
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
            Monitor de fatiga visual
          </h1>
          <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
            Análisis en tiempo real para prevenir la fatiga visual frente a la pantalla.
          </p>
        </div>
        {fatigue && <RiskBadge state={fatigue.state} />}
      </div>

      {showCamera ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <div className="space-y-4">
            {isPipActive ? (
              <PipPlaceholder onExitPip={exitPip} />
            ) : (
              <CameraPreview stream={stream} state={state}>
                {isTracking && <LiveIndicator />}
                {showLandmarks && analysis?.landmarks && isTracking && (
                  <LandmarkOverlay
                    landmarks={analysis.landmarks}
                    videoWidth={640}
                    videoHeight={480}
                  />
                )}
              </CameraPreview>
            )}

            <CameraStatus state={state} autoPaused={autoPaused} />

            {(calibration.phase === "waitingForFace" || calibration.phase === "counting" || calibration.phase === "failed") && (
              <CalibrationGuide
                phase={calibration.phase}
                countdown={calibration.countdown}
                progress={calibration.progress}
                faceDetected={analysis?.faceDetected ?? false}
                onRetry={retryCalibration}
              />
            )}

            <CameraControls
              status={state.status}
              onPause={pause}
              onResume={resume}
              onStop={stop}
              onRetry={start}
              isPipSupported={isPipSupported}
              isPipActive={isPipActive}
              onEnterPip={enterPip}
              onExitPip={exitPip}
            />
            {isTracking && (
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={showLandmarks}
                aria-label="Puntos de seguimiento facial"
                onClick={() => setShowLandmarks((value) => !value)}
                icon={
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                }
              >
                {showLandmarks ? "Ocultar puntos" : "Ver puntos de seguimiento"}
              </Button>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            {!isTracking && (
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Datos en pausa
              </p>
            )}
            <MetricPanel
              blinkRate={currentBlinkRate}
              distance={currentDistance}
              luma={currentLuma}
              sessionMinutes={sessionMinutes}
            />
            {fatigue && <AlertList output={fatigue} />}
          </aside>
        </div>
      ) : (
        <div className="space-y-4">
          <CameraPreview stream={stream} state={state} />
          <CameraStatus state={state} autoPaused={autoPaused} />
          <CameraControls
            status={state.status}
            onPause={pause}
            onResume={resume}
            onStop={stop}
            onRetry={start}
            isPipSupported={isPipSupported}
            isPipActive={isPipActive}
            onEnterPip={enterPip}
            onExitPip={exitPip}
          />
        </div>
      )}
    </main>
  );
}

function ProtectedRoute({ children }: { children: React.JSX.Element }): React.JSX.Element {
  const { user, loading, configured } = useAuth();

  if (!configured) return <Navigate to="/" replace />;
  if (loading) return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
        <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        Cargando…
      </div>
    </main>
  );
  if (!user) return <Navigate to="/auth" replace />;

  return children;
}

export function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SyncProvider>
        <CameraProvider>
        <div className="min-h-screen bg-slate-50 transition-colors duration-300 dark:bg-slate-950">
          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-slate-900 focus:shadow-md focus:outline-2 focus:outline-offset-2 focus:outline-brand-500 dark:focus:bg-slate-800 dark:focus:text-white">
            Saltar al contenido
          </a>
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        </CameraProvider>
        </SyncProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
