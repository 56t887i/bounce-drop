-- BOUNCE DROP cloud game saves + public balance leaderboard
-- Run this once in Supabase SQL Editor.
create table if not exists public.game_saves (
  user_id text primary key,
  display_name text not null default 'Игрок',
  avatar_url text,
  balance bigint not null default 5000 check (balance >= 0 and balance <= 1000000000),
  inventory jsonb not null default '[]'::jsonb,
  history jsonb not null default '[]'::jsonb,
  farm_hits bigint not null default 0 check (farm_hits >= 0),
  farm_bonus boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists game_saves_leaderboard_idx
  on public.game_saves (balance desc, updated_at asc);

alter table public.game_saves enable row level security;
revoke all on table public.game_saves from anon, authenticated;
-- The app accesses this table only from server routes using SUPABASE_SERVICE_ROLE_KEY.
