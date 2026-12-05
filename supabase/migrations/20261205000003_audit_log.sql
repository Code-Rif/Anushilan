-- Migration 0003 — staff audit log (Phase 0 security).
-- Adds staff_audit_log behind /admin/audit: one append-only row for every
-- staff action that changes content or accounts (question approve/reject,
-- question create/edit, user role change), written by the server actions in
-- lib/study/staff-actions.ts after the action itself succeeds.
--
-- RLS choice — why there IS an insert policy:
-- This app has no service-role client. Server actions run through the
-- session-bound Supabase client (publishable key + the signed-in user's
-- JWT), so every write is RLS-checked as that user — an insert into this
-- table would be denied without a policy. The insert policy is therefore
-- restricted two ways: only staff (is_staff()) may insert, and only rows
-- naming themselves as the actor (actor_id = auth.uid()), so nobody can
-- forge a log entry for someone else. Reads are admin-only. There are
-- deliberately NO update/delete policies: through the API the log is
-- append-only.
-- Safe to re-run.

-- ----------------------------------------------------------------------------
-- staff_audit_log — who did what in /admin and /studio, newest last
-- ----------------------------------------------------------------------------
create table if not exists public.staff_audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.profiles (id) on delete set null,
  actor_email text,
  action      text not null,
  target_type text not null,
  target_id   text,
  detail      text,
  created_at  timestamptz not null default now()
);

create index if not exists staff_audit_log_created_idx
  on public.staff_audit_log (created_at desc);

-- ============================================================================
-- Row Level Security — admins read; staff append rows about themselves only
-- ============================================================================
alter table public.staff_audit_log enable row level security;

drop policy if exists staff_audit_log_admin_read on public.staff_audit_log;
create policy staff_audit_log_admin_read on public.staff_audit_log
  for select using (public.is_admin());

drop policy if exists staff_audit_log_staff_insert on public.staff_audit_log;
create policy staff_audit_log_staff_insert on public.staff_audit_log
  for insert with check (public.is_staff() and actor_id = auth.uid());
