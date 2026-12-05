-- NexRep — Draft Schema Supabase (PostgreSQL)
-- Mengacu pada PRD-Aplikasi-NexRep.md (v2.0) & app/src/types.ts
-- Jalankan file ini lebih dulu sebelum docs/rls.sql.

create extension if not exists "pgcrypto";

-- Trigger utilitas untuk memperbarui kolom updated_at otomatis.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES (extends auth.users)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'trainee' check (role in ('trainee', 'coach')),
  tier text not null default 'basic' check (tier in ('basic', 'pro')),
  tier_expires_at timestamptz null,
  name text not null,
  username text not null unique,
  initials text not null default '',
  weight_kg numeric(5,2) null check (weight_kg is null or weight_kg > 0),
  height_cm integer null check (height_cm is null or height_cm > 0),
  unit text not null default 'kg' check (unit in ('kg', 'lbs')),
  haptic_enabled boolean not null default true,
  -- Field khusus Coach
  title text not null default '',
  bio text not null default '',
  specialties text[] not null default '{}',
  coach_code text unique null,
  logo_url text null,
  client_quota integer not null default 3 check (client_quota >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_coach_code on public.profiles(coach_code) where coach_code is not null;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. TEMPLATES (Master Program Library milik Coach)
-- ============================================================================
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  focus text not null default 'Strength',
  weeks integer not null default 8 check (weeks > 0 and weeks <= 52),
  estimated_minutes integer not null default 0 check (estimated_minutes >= 0),
  exercises jsonb not null default '[]'::jsonb,
  assigned_count integer not null default 0 check (assigned_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_templates_coach on public.templates(coach_id);

drop trigger if exists trg_templates_updated_at on public.templates;
create trigger trg_templates_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. CLIENTS (Relasi Coach <-> Trainee + status kepatuhan)
-- ============================================================================
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.profiles(id) on delete cascade,
  trainee_id uuid null references public.profiles(id) on delete set null,
  display_name text not null,
  initials text not null default '',
  activity text not null default 'idle' check (activity in ('just_updated', 'idle', 'needs_attention')),
  adherence smallint not null default 0 check (adherence between 0 and 100),
  streak integer not null default 0 check (streak >= 0),
  template_id uuid null references public.templates(id) on delete set null,
  program_name text not null default 'Belum di-assign',
  pinned_note text not null default '',
  last_update_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_clients_coach_trainee unique (coach_id, trainee_id)
);

create index if not exists idx_clients_coach on public.clients(coach_id);
create index if not exists idx_clients_trainee on public.clients(trainee_id) where trainee_id is not null;
create index if not exists idx_clients_activity on public.clients(coach_id, activity);

drop trigger if exists trg_clients_updated_at on public.clients;
create trigger trg_clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. ROUTINES (Smart Routine milik Trainee / Coach dalam Trainee Mode)
-- ============================================================================
create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_routines_user on public.routines(user_id, updated_at desc);

drop trigger if exists trg_routines_updated_at on public.routines;
create trigger trg_routines_updated_at
  before update on public.routines
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. SESSIONS (Riwayat sesi latihan selesai — volume selalu dalam kg)
-- ============================================================================
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  routine_id uuid null references public.routines(id) on delete set null,
  name text not null,
  started_at timestamptz not null,
  finished_at timestamptz not null,
  volume_kg numeric(10,2) not null default 0 check (volume_kg >= 0),
  prs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint chk_sessions_time check (finished_at >= started_at)
);

create index if not exists idx_sessions_user_started on public.sessions(user_id, started_at desc);

-- ============================================================================
-- 6. SET_LOGS (Detail setiap set dalam sebuah sesi — beban selalu dalam kg)
-- ============================================================================
create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  exercise_id text not null,
  exercise_name text not null,
  muscle text not null default '',
  exercise_order smallint not null default 0,
  set_order smallint not null default 0,
  set_type text not null default '1' check (set_type in ('W', '1', '2', '3', 'D', 'F')),
  weight_kg numeric(6,2) null check (weight_kg is null or weight_kg >= 0),
  reps smallint null check (reps is null or reps >= 0),
  done boolean not null default false,
  is_pr boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_set_logs_session on public.set_logs(session_id, exercise_order, set_order);
create index if not exists idx_set_logs_exercise on public.set_logs(exercise_id);

-- ============================================================================
-- 7. CHECK_INS (Weekly Check-in + Video Form Check klien)
-- ============================================================================
create table if not exists public.check_ins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  trainee_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  weight_kg numeric(5,2) null check (weight_kg is null or weight_kg > 0),
  sleep_hours numeric(3,1) null check (sleep_hours is null or (sleep_hours >= 0 and sleep_hours <= 24)),
  rpe smallint null check (rpe is null or rpe between 1 and 10),
  video_url text null,
  video_title text null,
  video_duration text null,
  pending_review boolean not null default false,
  coach_feedback text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_check_ins_client_week on public.check_ins(client_id, week_start desc);
create index if not exists idx_check_ins_pending on public.check_ins(client_id) where pending_review = true;

drop trigger if exists trg_check_ins_updated_at on public.check_ins;
create trigger trg_check_ins_updated_at
  before update on public.check_ins
  for each row execute function public.set_updated_at();
