export interface Database {
  public: {
    Tables: {
      sessions: {
        Row: {
          id: string;
          user_id: string;
          started_at: string;
          ended_at: string | null;
          duration_minutes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          started_at: string;
          ended_at?: string | null;
          duration_minutes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          started_at?: string;
          ended_at?: string | null;
          duration_minutes?: number;
          created_at?: string;
        };
      };
      metric_aggregates: {
        Row: {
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
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          blink_rate: number;
          distance_cm: number;
          ambient_light: number;
          score: number;
          state: string;
          triggered_rules: string[];
          timestamp: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          user_id?: string;
          blink_rate?: number;
          distance_cm?: number;
          ambient_light?: number;
          score?: number;
          state?: string;
          triggered_rules?: string[];
          timestamp?: string;
          created_at?: string;
        };
      };
    };
  };
}
