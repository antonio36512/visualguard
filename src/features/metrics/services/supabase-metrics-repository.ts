import { supabase } from "../../auth/services/supabase-client";
import type { MetricsRepository, MetricAggregateRecord, SessionRecord } from "./metrics-repository";

export class SupabaseMetricsRepository implements MetricsRepository {
  async createSession(userId: string, startedAt: string): Promise<string> {
    if (!supabase) throw new Error("Supabase not configured");
    const { data, error } = await supabase
      .from("sessions")
      .insert({ user_id: userId, started_at: startedAt })
      .select("id")
      .single();
    if (error) throw error;
    return data.id;
  }

  async endSession(sessionId: string, endedAt: string, durationMinutes: number): Promise<void> {
    if (!supabase) throw new Error("Supabase not configured");
    const { error } = await supabase
      .from("sessions")
      .update({ ended_at: endedAt, duration_minutes: durationMinutes })
      .eq("id", sessionId);
    if (error) throw error;
  }

  async saveAggregate(
    sessionId: string,
    userId: string,
    aggregate: Omit<MetricAggregateRecord, "id" | "session_id" | "user_id" | "created_at">,
  ): Promise<void> {
    if (!supabase) throw new Error("Supabase not configured");
    const { error } = await supabase.from("metric_aggregates").insert({
      session_id: sessionId,
      user_id: userId,
      blink_rate: aggregate.blink_rate,
      distance_cm: aggregate.distance_cm,
      ambient_light: aggregate.ambient_light,
      score: aggregate.score,
      state: aggregate.state,
      triggered_rules: aggregate.triggered_rules,
      timestamp: aggregate.timestamp,
    });
    if (error) throw error;
  }

  async getSessions(userId: string, limit = 20): Promise<SessionRecord[]> {
    if (!supabase) throw new Error("Supabase not configured");
    const { data, error } = await supabase
      .from("sessions")
      .select("*")
      .eq("user_id", userId)
      .order("started_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  }

  async getAggregates(sessionId: string): Promise<MetricAggregateRecord[]> {
    if (!supabase) throw new Error("Supabase not configured");
    const { data, error } = await supabase
      .from("metric_aggregates")
      .select("*")
      .eq("session_id", sessionId)
      .order("timestamp", { ascending: true });
    if (error) throw error;
    return data ?? [];
  }
}
