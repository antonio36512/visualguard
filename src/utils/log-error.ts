export function logError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[VisualGuard] ${context}:`, error);

  try {
    const entry = { context, message, timestamp: new Date().toISOString() };
    const stored = localStorage.getItem("vg_errors");
    const errors = stored ? (JSON.parse(stored) as unknown[]) : [];
    errors.push(entry);
    localStorage.setItem("vg_errors", JSON.stringify(errors.slice(-50)));
  } catch {
  }
}
