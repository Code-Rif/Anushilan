-- 0004: image support for questions (figure repair, 2026-12-09)
--
-- image_url: optional stem figure for a question (a public image URL).
-- options_are_images: when true, every entry of the options JSONB array is
-- an image URL instead of text. Both are additive; existing rows keep
-- working unchanged (no figure, text options).

alter table public.questions
  add column if not exists image_url text,
  add column if not exists options_are_images boolean not null default false;
