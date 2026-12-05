-- Migration 0002 — previous-year papers archive (Phase 1/2).
-- Adds the papers + paper_questions tables behind /papers, and lets
-- quiz_attempts record paper sittings (mode = 'paper', paper_id set).
-- Papers are full-length sittings: unlike topic/library practice they are
-- NOT split into ≤25-question sets (roadmap rule, 2026-12-05).
-- Question visibility is unchanged: students only ever see questions with
-- status = 'approved'; a paper serves its approved questions in position
-- order and counts them truthfully until the rest are approved.
-- Safe to re-run.

-- ----------------------------------------------------------------------------
-- papers — one row per past exam paper in the archive
-- ----------------------------------------------------------------------------
create table if not exists public.papers (
  id               bigint generated always as identity primary key,
  slug             text not null unique,
  title            text not null,
  exam_type        text not null check (exam_type in ('bcs', 'bank', 'govt')),
  question_count   int  not null check (question_count > 0),
  duration_minutes int  not null default 120 check (duration_minutes > 0),
  created_at       timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- paper_questions — which questions make up a paper, in exam order
-- ----------------------------------------------------------------------------
create table if not exists public.paper_questions (
  paper_id    bigint not null references public.papers (id) on delete cascade,
  question_id bigint not null references public.questions (id) on delete cascade,
  position    int not null check (position > 0),
  primary key (paper_id, question_id),
  unique (paper_id, position)
);

create index if not exists paper_questions_paper_idx
  on public.paper_questions (paper_id, position);
create index if not exists paper_questions_question_idx
  on public.paper_questions (question_id);

-- ----------------------------------------------------------------------------
-- quiz_attempts — record which paper a 'paper' sitting belongs to
-- ----------------------------------------------------------------------------
alter table public.quiz_attempts
  add column if not exists paper_id bigint references public.papers (id) on delete set null;

create index if not exists quiz_attempts_paper_idx
  on public.quiz_attempts (paper_id);

alter table public.quiz_attempts drop constraint if exists quiz_attempts_mode_check;
alter table public.quiz_attempts
  add constraint quiz_attempts_mode_check
  check (mode in ('topic', 'library', 'quick_mix', 'notebook', 'paper'));

-- ============================================================================
-- Row Level Security — archive tables are public-read, never public-write
-- (rows are added by migrations/seeds run by the project owner).
-- ============================================================================
alter table public.papers enable row level security;
alter table public.paper_questions enable row level security;

drop policy if exists papers_select_all on public.papers;
create policy papers_select_all on public.papers
  for select using (true);

drop policy if exists paper_questions_select_all on public.paper_questions;
create policy paper_questions_select_all on public.paper_questions
  for select using (true);
