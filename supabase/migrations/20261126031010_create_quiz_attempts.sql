create table public.quiz_attempts (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null,
  quiz_key text not null check (quiz_key = 'percentages-v1'),
  answers smallint[] not null check (
    array_ndims(answers) = 1 and array_lower(answers, 1) = 1 and
    cardinality(answers) = 5 and array_position(answers, null) is null and
    answers <@ array[0,1,2,3]::smallint[]
  ),
  completed_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index quiz_attempts_recent on public.quiz_attempts (user_id, completed_at desc);
alter table public.quiz_attempts enable row level security;

revoke all on public.quiz_attempts from public, anon, authenticated;
grant select, insert (id, quiz_key, answers) on public.quiz_attempts to authenticated;

create policy "Students read their own attempts" on public.quiz_attempts
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Students submit their own attempts" on public.quiz_attempts
  for insert to authenticated with check (user_id = (select auth.uid()));
