-- NexRep — Draft Row Level Security (RLS) & Server RPCs
-- Jalankan setelah docs/schema.sql.
-- Prinsip: trainee hanya melihat & mengubah datanya sendiri; coach hanya melihat
-- data klien yang terhubung dengannya; role/tier hanya boleh diubah Super Admin (service_role).

-- ============================================================================
-- HELPER: cek apakah user memiliki status Pro yang masih aktif (belum expired)
-- ============================================================================
create or replace function public.has_active_pro(user_uuid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = user_uuid
      and p.tier = 'pro'
      and (p.tier_expires_at is null or p.tier_expires_at > now())
  );
$$;

-- ============================================================================
-- TRIGGER SIGNUP: buat baris profiles default aman saat user baru mendaftar
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_username text;
  v_initials text;
begin
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1));
  v_username := lower(regexp_replace(
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), split_part(new.email, '@', 1)),
    '[^a-zA-Z0-9_]', '', 'g'
  )) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  v_initials := upper(substr(v_name, 1, 2));

  insert into public.profiles (id, email, role, tier, name, username, initials)
  values (new.id, coalesce(new.email, ''), 'trainee', 'basic', v_name, v_username, v_initials)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- HELPER: cek apakah auth.uid() adalah coach dari trainee tertentu
-- ============================================================================
create or replace function public.is_coach_of(target_trainee_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.clients c
    where c.coach_id = auth.uid()
      and c.trainee_id = target_trainee_id
  );
$$;

-- ============================================================================
-- PROTEKSI KOLOM SENSITIF PADA PROFILES (anti privilege escalation)
-- User biasa tidak boleh menaikkan tier ke 'pro' atau mengubah role ke 'coach' sendiri.
-- Perubahan role/tier dilakukan oleh Super Admin (service_role / Supabase Studio).
-- ============================================================================
create or replace function public.guard_profile_privileged_fields()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'authenticated' then
    if new.role is distinct from old.role
       or new.tier is distinct from old.tier
       or new.tier_expires_at is distinct from old.tier_expires_at
       or new.client_quota is distinct from old.client_quota then
      raise exception 'Perubahan role, tier, atau kuota hanya diizinkan melalui admin/server.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_privileged on public.profiles;
create trigger trg_guard_profile_privileged
  before update on public.profiles
  for each row execute function public.guard_profile_privileged_fields();

-- ============================================================================
-- AKTIFKAN RLS DI SEMUA TABEL
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.clients enable row level security;
alter table public.routines enable row level security;
alter table public.sessions enable row level security;
alter table public.set_logs enable row level security;
alter table public.check_ins enable row level security;

-- ============================================================================
-- 1. POLICIES: PROFILES
-- ============================================================================
drop policy if exists "profiles_select_self_or_linked" on public.profiles;
create policy "profiles_select_self_or_linked"
  on public.profiles for select
  using (
    id = auth.uid()
    or public.is_coach_of(id)
    or exists (
      select 1 from public.clients c
      where c.trainee_id = auth.uid()
        and c.coach_id = profiles.id
    )
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================================
-- 2. POLICIES: CLIENTS
-- ============================================================================
drop policy if exists "clients_select_coach_or_trainee" on public.clients;
create policy "clients_select_coach_or_trainee"
  on public.clients for select
  using (coach_id = auth.uid() or trainee_id = auth.uid());

drop policy if exists "clients_coach_insert" on public.clients;
create policy "clients_coach_insert"
  on public.clients for insert
  with check (
    coach_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'coach'
        and (
          public.has_active_pro(auth.uid())
          or (select count(*) from public.clients c where c.coach_id = auth.uid()) < p.client_quota
        )
    )
  );

drop policy if exists "clients_coach_update" on public.clients;
create policy "clients_coach_update"
  on public.clients for update
  using (coach_id = auth.uid())
  with check (coach_id = auth.uid());

drop policy if exists "clients_delete_coach_or_self_unlink" on public.clients;
create policy "clients_delete_coach_or_self_unlink"
  on public.clients for delete
  using (coach_id = auth.uid() or trainee_id = auth.uid());

-- ============================================================================
-- 3. POLICIES: ROUTINES (enforce limit 3 untuk Basic Trainee di sisi DB)
-- ============================================================================
drop policy if exists "routines_select_owner_or_coach" on public.routines;
create policy "routines_select_owner_or_coach"
  on public.routines for select
  using (user_id = auth.uid() or public.is_coach_of(user_id));

drop policy if exists "routines_insert_owner_within_quota" on public.routines;
create policy "routines_insert_owner_within_quota"
  on public.routines for insert
  with check (
    user_id = auth.uid()
    and (
      public.has_active_pro(auth.uid())
      or (select count(*) from public.routines r where r.user_id = auth.uid()) < 3
    )
  );

drop policy if exists "routines_update_owner" on public.routines;
create policy "routines_update_owner"
  on public.routines for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "routines_delete_owner" on public.routines;
create policy "routines_delete_owner"
  on public.routines for delete
  using (user_id = auth.uid());

-- ============================================================================
-- 4. POLICIES: SESSIONS
-- ============================================================================
drop policy if exists "sessions_select_owner_or_coach" on public.sessions;
create policy "sessions_select_owner_or_coach"
  on public.sessions for select
  using (user_id = auth.uid() or public.is_coach_of(user_id));

drop policy if exists "sessions_insert_owner" on public.sessions;
create policy "sessions_insert_owner"
  on public.sessions for insert
  with check (user_id = auth.uid());

drop policy if exists "sessions_update_owner" on public.sessions;
create policy "sessions_update_owner"
  on public.sessions for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "sessions_delete_owner" on public.sessions;
create policy "sessions_delete_owner"
  on public.sessions for delete
  using (user_id = auth.uid());

-- ============================================================================
-- 5. POLICIES: SET_LOGS (mewarisi kepemilikan dari sessions)
-- ============================================================================
drop policy if exists "set_logs_select_owner_or_coach" on public.set_logs;
create policy "set_logs_select_owner_or_coach"
  on public.set_logs for select
  using (
    exists (
      select 1 from public.sessions s
      where s.id = set_logs.session_id
        and (s.user_id = auth.uid() or public.is_coach_of(s.user_id))
    )
  );

drop policy if exists "set_logs_modify_owner" on public.set_logs;
create policy "set_logs_modify_owner"
  on public.set_logs for all
  using (
    exists (
      select 1 from public.sessions s
      where s.id = set_logs.session_id
        and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = set_logs.session_id
        and s.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 6. POLICIES: CHECK_INS
-- ============================================================================
drop policy if exists "check_ins_select_trainee_or_coach" on public.check_ins;
create policy "check_ins_select_trainee_or_coach"
  on public.check_ins for select
  using (
    trainee_id = auth.uid()
    or exists (
      select 1 from public.clients c
      where c.id = check_ins.client_id and c.coach_id = auth.uid()
    )
  );

drop policy if exists "check_ins_insert_trainee" on public.check_ins;
create policy "check_ins_insert_trainee"
  on public.check_ins for insert
  with check (
    trainee_id = auth.uid()
    and exists (
      select 1 from public.clients c
      where c.id = check_ins.client_id and c.trainee_id = auth.uid()
    )
  );

create or replace function public.guard_check_in_coach_update()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'authenticated' and auth.uid() <> old.trainee_id then
    if new.client_id is distinct from old.client_id
       or new.trainee_id is distinct from old.trainee_id
       or new.week_start is distinct from old.week_start
       or new.weight_kg is distinct from old.weight_kg
       or new.sleep_hours is distinct from old.sleep_hours
       or new.rpe is distinct from old.rpe
       or new.video_url is distinct from old.video_url then
      raise exception 'Coach hanya diizinkan memperbarui status review dan feedback.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_check_in_coach_update on public.check_ins;
create trigger trg_guard_check_in_coach_update
  before update on public.check_ins
  for each row execute function public.guard_check_in_coach_update();

drop policy if exists "check_ins_update_coach_review" on public.check_ins;
create policy "check_ins_update_coach_review"
  on public.check_ins for update
  using (
    exists (
      select 1 from public.clients c
      where c.id = check_ins.client_id and c.coach_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.clients c
      where c.id = check_ins.client_id and c.coach_id = auth.uid()
    )
  );

-- ============================================================================
-- 7. POLICIES: TEMPLATES (hanya akun dengan role = 'coach')
-- ============================================================================
drop policy if exists "templates_coach_all" on public.templates;
create policy "templates_coach_all"
  on public.templates for all
  using (
    coach_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'coach'
    )
  )
  with check (
    coach_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'coach'
    )
  );

drop policy if exists "templates_select_assigned_client" on public.templates;
create policy "templates_select_assigned_client"
  on public.templates for select
  using (
    exists (
      select 1 from public.clients c
      where c.template_id = templates.id
        and c.trainee_id = auth.uid()
    )
  );

-- ============================================================================
-- 8. RPC: KLAIM KODE UNDANGAN COACH (validasi kode & kuota di server)
-- ============================================================================
create or replace function public.claim_invite_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trainee public.profiles%rowtype;
  v_coach public.profiles%rowtype;
  v_active_count integer;
  v_client_id uuid;
begin
  if auth.uid() is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select * into v_trainee from public.profiles where id = auth.uid();
  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  -- Kunci baris coach dengan FOR UPDATE untuk mencegah race condition kuota Basic.
  select * into v_coach
  from public.profiles
  where upper(coach_code) = upper(trim(p_code))
    and role = 'coach'
  limit 1
  for update;

  if not found then
    raise exception 'INVALID_INVITE_CODE';
  end if;

  if v_coach.id = v_trainee.id then
    raise exception 'CANNOT_LINK_SELF';
  end if;

  select count(*) into v_active_count from public.clients where coach_id = v_coach.id;
  if not public.has_active_pro(v_coach.id) and v_active_count >= v_coach.client_quota then
    raise exception 'COACH_QUOTA_REACHED';
  end if;

  insert into public.clients (coach_id, trainee_id, display_name, initials, activity)
  values (v_coach.id, v_trainee.id, v_trainee.name, v_trainee.initials, 'just_updated')
  on conflict (coach_id, trainee_id) do update
    set last_update_at = now(),
        activity = 'just_updated'
  returning id into v_client_id;

  return jsonb_build_object(
    'clientId', v_client_id,
    'coachId', v_coach.id,
    'coachName', v_coach.name,
    'coachCode', v_coach.coach_code
  );
end;
$$;

grant execute on function public.claim_invite_code(text) to authenticated;
