-- ============================================================================
-- Migration 0006 — five-option questions (Dec 2026)
--
-- Real IBA/BUET-set papers (Petrobangla AM Administration 2024 first) carry
-- FIVE options (ক–ঙ), and the fifth option ("কোনোটিই নয়") is the official
-- key in several verified items. The bank was built for 4-option BCS items
-- only: questions_options_check forced exactly 4 options and two index
-- checks capped every answer/key at 0–3, so a faithful harvest of any
-- 5-option paper was impossible without falsifying official questions.
-- Rif approved proper 5-option support (2026-12-09) instead.
--
--   * questions_options_check — allow 4 OR 5 options (nothing else changes:
--     existing 4-option rows stay valid, no data is touched).
--   * questions_correct_index_check — key may now be 0–4.
--   * attempt_answers_selected_index_check — a student's saved answer may
--     now be index 4 (found during the 5-option survey; without this, a
--     5th-option answer in a signed-in attempt would fail to save).
-- ============================================================================

alter table public.questions drop constraint if exists questions_options_check;
alter table public.questions
  add constraint questions_options_check
  check ((jsonb_typeof(options) = 'array'::text)
         and (jsonb_array_length(options) in (4, 5)));

alter table public.questions drop constraint if exists questions_correct_index_check;
alter table public.questions
  add constraint questions_correct_index_check
  check ((correct_index >= 0) and (correct_index <= 4));

alter table public.attempt_answers drop constraint if exists attempt_answers_selected_index_check;
alter table public.attempt_answers
  add constraint attempt_answers_selected_index_check
  check ((selected_index is null)
         or ((selected_index >= 0) and (selected_index <= 4)));
