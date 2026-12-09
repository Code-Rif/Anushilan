-- ============================================================================
-- Migration 0005 — subject grouping for the practice page (Dec 2026)
--
-- The paper harvests filed questions under 154 fine-grained topics, 139 of
-- them holding only 1-19 approved questions, so /practice was a wall of
-- nearly-empty cards. Hybrid decision (Rif, 2026-12-09): /practice groups
-- by the 12 BCS subjects instead (each already holds 60-300 approved
-- questions across its topics); topics remain the unit inside courses,
-- papers and admin.
--
--   * topics.subject — the subject slug (lib/study/subjects.ts owns the
--     display names and order). Every existing topic is mapped below.
--   * quiz_attempts.subject + mode 'subject' — subject sittings are
--     recorded like topic/library/paper sittings.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- topics — which subject each topic belongs to
-- ----------------------------------------------------------------------------
alter table public.topics
  add column if not exists subject text;

alter table public.topics drop constraint if exists topics_subject_check;
alter table public.topics
  add constraint topics_subject_check
  check (subject in (
    'bangla-grammar', 'bangla-literature', 'english-grammar',
    'english-literature', 'bangladesh-affairs', 'international-affairs',
    'geography', 'general-science', 'ict', 'math', 'mental-ability',
    'ethics'
  ));

create index if not exists topics_subject_idx on public.topics (subject);

-- বাংলা ব্যাকরণ (incl. the original course topics, the Lecture 2 word-origin
-- set, and the Lecture 3 ধ্বনি পরিবর্তন seed topic)
update public.topics set subject = 'bangla-grammar'
where id in (1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 74, 75, 76, 77, 78, 79, 80, 81,
             137, 138, 139, 140, 165, 166, 167);

-- বাংলা সাহিত্য
update public.topics set subject = 'bangla-literature'
where id in (82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 141, 142, 143, 157, 158);

-- English Language & Grammar (the original Grammar topic carries the bank)
update public.topics set subject = 'english-grammar'
where id in (15);

-- English Literature
update public.topics set subject = 'english-literature'
where id in (38, 39, 40, 41, 42, 126, 127);

-- বাংলাদেশ বিষয়াবলি (incl. Banking Awareness — a bank-exam topic whose
-- closest BCS home is Bangladesh Affairs' economy/banking coverage)
update public.topics set subject = 'bangladesh-affairs'
where id in (16, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105,
             106, 144, 145, 146, 159, 168, 171);

-- আন্তর্জাতিক বিষয়াবলি (বিশ্বের ভৌগোলিক পরিচিতি sits here per the
-- coverage map, despite the geography-flavoured name)
update public.topics set subject = 'international-affairs'
where id in (43, 44, 45, 46, 47, 48, 49, 50, 128, 153, 172);

-- ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা
update public.topics set subject = 'geography'
where id in (107, 108, 109, 110, 111, 160);

-- সাধারণ বিজ্ঞান
update public.topics set subject = 'general-science'
where id in (117, 118, 119, 120, 121, 122, 123, 124, 125, 149, 150, 151,
             152, 162, 170);

-- কম্পিউটার ও তথ্য প্রযুক্তি (incl. the original Internet & Email topic)
update public.topics set subject = 'ict'
where id in (14, 51, 52, 53, 54, 55, 56, 57, 129, 130, 154);

-- গাণিতিক যুক্তি (incl. Percentage / Time & Work / Profit & Loss and the
-- harvest's সেট ও ভেনচিত্র, which the coverage map files under math)
update public.topics set subject = 'math'
where id in (9, 10, 11, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69,
             131, 132, 133, 134, 135, 155, 156, 163, 164);

-- মানসিক দক্ষতা (incl. Series + Seating Arrangement per the coverage map,
-- and Quick Mix — a virtual 0-question topic, mapped here inertly)
update public.topics set subject = 'mental-ability'
where id in (12, 13, 17, 112, 113, 114, 115, 116, 147, 148, 161, 169);

-- নৈতিকতা, মূল্যবোধ ও সুশাসন
update public.topics set subject = 'ethics'
where id in (70, 71, 72, 73, 136);

-- ----------------------------------------------------------------------------
-- quiz_attempts — record which subject a 'subject' sitting belongs to
-- ----------------------------------------------------------------------------
alter table public.quiz_attempts
  add column if not exists subject text;

create index if not exists quiz_attempts_subject_idx
  on public.quiz_attempts (subject);

alter table public.quiz_attempts drop constraint if exists quiz_attempts_mode_check;
alter table public.quiz_attempts
  add constraint quiz_attempts_mode_check
  check (mode in ('topic', 'library', 'quick_mix', 'notebook', 'paper', 'subject'));
