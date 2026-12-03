# Supabase layout for Anushilon v2

- `schema.sql` — the full database schema (profiles, topics, questions,
  quiz_attempts, attempt_answers, mistakes, lesson_progress) with Row Level
  Security. It has already been applied to the production project; keep this
  copy in sync with any future change.
- Question seed data is generated from the v1 question bank and is applied
  through the Supabase SQL Editor (seed.sql, seed-sondhi-part2.sql,
  cleanup-dedupe.sql live with the migration working files, not in git,
  because they are one-time data loads).
