import { Component, type ErrorInfo, type ReactNode } from "react";
import { logError } from "../utils/log-error";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    logError("ErrorBoundary", { error: error.message, stack: info.componentStack });
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <main id="main-content" className="mx-auto flex min-h-[60vh] max-w-xl items-center p-8">
            <section className="w-full text-center animate-fade-in">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-danger-50 dark:bg-danger-500/10">
                <svg className="h-8 w-8 text-danger-600 dark:text-danger-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                Algo salió mal
              </h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Recarga la página o vuelve a intentarlo.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-brand-800 hover:shadow-md hover:scale-[1.02] active:scale-[0.98] dark:bg-brand-600 dark:hover:bg-brand-500"
              >
                Recargar
              </button>
            </section>
          </main>
        )
      );
    }

    return this.props.children;
  }
}
