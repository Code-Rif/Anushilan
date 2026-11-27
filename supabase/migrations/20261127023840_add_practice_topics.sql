alter table public.quiz_attempts
  drop constraint quiz_attempts_quiz_key_check,
  add constraint quiz_attempts_quiz_key_check
    check (quiz_key in ('percentages-v1', 'profit-loss-v1', 'simple-interest-v1'));
