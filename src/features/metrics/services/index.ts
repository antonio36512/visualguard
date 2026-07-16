export interface MetricAggregate {
  id: string;
  session_id: string;
  user_id: string;
  blink_rate: number;
  distance_cm: number;
  ambient_light: number;
  score: number;
  state: string;
  triggered_rules: string[];
  timestamp: string;
  created_at: string;
}

export interface SessionRecord {
  id: string;
  user_id: string;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number;
  created_at: string;
}
