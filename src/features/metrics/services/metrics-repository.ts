import type { Database } from "../../../types/supabase";

export type SessionRecord = Database["public"]["Tables"]["sessions"]["Row"];
export type MetricAggregateRecord = Database["public"]["Tables"]["metric_aggregates"]["Row"];

export interface MetricsRepository {
  createSession(userId: string, startedAt: string): Promise<string>;
  endSession(sessionId: string, endedAt: string, durationMinutes: number): Promise<void>;
  saveAggregate(sessionId: string, userId: string, aggregate: Omit<MetricAggregateRecord, "id" | "session_id" | "user_id" | "created_at">): Promise<void>;
  getSessions(userId: string, limit?: number): Promise<SessionRecord[]>;
  getAggregates(sessionId: string): Promise<MetricAggregateRecord[]>;
}
