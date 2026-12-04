# Supabase layout for Anushilon v2

- `migrations/` — versioned migrations, applied with the Supabase CLI
  (`supabase db push`) from 2026-12-04 on. `20261204000001_initial_schema.sql`
  captures the schema exactly as it already lives on the production project
  (apply it to a FRESH project only). Every future schema change ships as a
  new migration file here — no more hand-pasted SQL in production.
- `schema.sql` — the full database schema (profiles, topics, questions,
  quiz_attempts, attempt_answers, mistakes, lesson_progress, enrollments)
  with Row Level Security. It has already been applied to the production
  project; it is the source migration 0001 was captured from.
- Question seed data is generated from the v1 question bank and is applied
  through the Supabase SQL Editor (seed.sql, seed-sondhi-part2.sql,
  cleanup-dedupe.sql live with the migration working files, not in git,
  because they are one-time data loads).
