import { describe, expect, it, beforeEach } from "vitest";
import {
  getPendingAggregates,
  enqueueAggregate,
  clearAggregateQueue,
  flushAggregates,
  pendingCount,
  peekAggregates,
  removeAggregates,
} from "./metrics-buffer";

const BASE_ENTRY = {
  blinkRate: 15,
  distance: 50,
  luma: 120,
  sessionMinutes: 10,
  score: 0.3,
  state: "green",
  triggeredRules: [],
  timestamp: "2026-07-12T00:00:00Z",
};

beforeEach(() => {
  localStorage.clear();
});

describe("metrics-buffer", () => {
  it("returns empty array when no data", () => {
    expect(getPendingAggregates()).toEqual([]);
  });

  it("enqueues and retrieves a single entry", () => {
    enqueueAggregate("session-1", BASE_ENTRY);
    const entries = getPendingAggregates();
    expect(entries).toHaveLength(1);
    expect(entries[0].sessionId).toBe("session-1");
    expect(entries[0].id).toBeTruthy();
    expect(entries[0].blinkRate).toBe(15);
    expect(pendingCount()).toBe(1);
  });

  it("enqueues multiple entries preserving order", () => {
    const entry2 = { ...BASE_ENTRY, timestamp: "2026-07-12T00:01:00Z" };
    enqueueAggregate("session-1", BASE_ENTRY);
    enqueueAggregate("session-1", entry2);
    expect(pendingCount()).toBe(2);
    const entries = getPendingAggregates();
    expect(entries[1].timestamp).toBe("2026-07-12T00:01:00Z");
  });

  it("clears the queue", () => {
    enqueueAggregate("session-1", BASE_ENTRY);
    clearAggregateQueue();
    expect(getPendingAggregates()).toEqual([]);
    expect(pendingCount()).toBe(0);
  });

  it("flush returns and clears", () => {
    enqueueAggregate("session-1", BASE_ENTRY);
    const flushed = flushAggregates();
    expect(flushed).toHaveLength(1);
    expect(flushed[0].sessionId).toBe("session-1");
    expect(pendingCount()).toBe(0);
  });

  it("peek does not remove entries", () => {
    enqueueAggregate("session-1", BASE_ENTRY);
    const first = peekAggregates();
    const second = peekAggregates();
    expect(first).toHaveLength(1);
    expect(second).toHaveLength(1);
  });

  it("remove removes only specified entries", () => {
    enqueueAggregate("session-1", BASE_ENTRY);
    enqueueAggregate("session-1", { ...BASE_ENTRY, timestamp: "later" });
    const entries = peekAggregates();
    removeAggregates([entries[0].id]);
    const remaining = peekAggregates();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(entries[1].id);
  });

  it("handles corrupted JSON gracefully", () => {
    localStorage.setItem("vg_metrics_queue", "{invalid json");
    expect(getPendingAggregates()).toEqual([]);
  });

  it("handles localStorage errors gracefully", () => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new Error("quota");
    };
    expect(getPendingAggregates()).toEqual([]);
    Storage.prototype.getItem = original;
  });
});
