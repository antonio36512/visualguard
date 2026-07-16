interface MetricAggregateBase {
  blinkRate: number;
  distance: number;
  luma: number;
  sessionMinutes: number;
  score: number;
  state: string;
  triggeredRules: string[];
  timestamp: string;
}

interface MetricAggregate extends MetricAggregateBase {
  id: string;
  sessionId: string;
}

const STORAGE_KEY = "vg_metrics_queue";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readQueue(): MetricAggregate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as MetricAggregate[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: MetricAggregate[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch {
  }
}

export function getPendingAggregates(): MetricAggregate[] {
  return readQueue();
}

export function enqueueAggregate(
  sessionId: string,
  entry: MetricAggregateBase,
): void {
  const queue = readQueue();
  queue.push({ id: generateId(), sessionId, ...entry });
  writeQueue(queue);
  window.dispatchEvent(new Event("vg_metrics_queued"));
}

export function peekAggregates(): MetricAggregate[] {
  return readQueue();
}

export function removeAggregates(ids: string[]): void {
  if (ids.length === 0) return;
  const queue = readQueue();
  const idsSet = new Set(ids);
  const remaining = queue.filter((e) => !idsSet.has(e.id));
  if (remaining.length < queue.length) {
    writeQueue(remaining);
  }
}

export function clearAggregateQueue(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
  }
}

export function flushAggregates(): MetricAggregate[] {
  const queue = readQueue();
  clearAggregateQueue();
  return queue;
}

export function pendingCount(): number {
  return readQueue().length;
}

export type { MetricAggregate, MetricAggregateBase };
