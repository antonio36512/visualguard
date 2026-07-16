create table if not exists public.metric_aggregates (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references public.sessions(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  blink_rate numeric not null default 0,
  distance_cm numeric not null default 0,
  ambient_light numeric not null default 0,
  score numeric not null default 0,
  state text not null default 'optimo',
  triggered_rules jsonb not null default '[]'::jsonb,
  timestamp timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.metric_aggregates enable row level security;

create policy "Users can view own aggregates"
  on public.metric_aggregates for select
  using (auth.uid() = user_id);

create policy "Users can insert own aggregates"
  on public.metric_aggregates for insert
  with check (auth.uid() = user_id);

create index if not exists idx_aggregates_session_id on public.metric_aggregates(session_id);
create index if not exists idx_aggregates_user_id on public.metric_aggregates(user_id);
create index if not exists idx_aggregates_timestamp on public.metric_aggregates(timestamp desc);
