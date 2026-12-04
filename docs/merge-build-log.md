# Merge build log — v1 features into v2

Rif's decision (2026-12-03): Anushilon becomes ONE project — this Next.js +
Supabase app. The static v1 site stays live as the demo/backup and receives
no further development. This log records the port of v1's features.

## Done (2026-12-03, Rumi)

- **Practice index** (`/practice`): every topic in the database with its
  question count, the MCQ library (Video 1 / Video 2), and Quick Mix.
- **Quiz engine** (`/quiz/topic/[id]`, `/quiz/library/[group]`,
  `/quiz/quick`, `/quiz/notebook`): one question at a time, skip support,
  elapsed timer, server-side grading (answers are never sent to the browser
  before submission), and a full review with correct answers + explanations.
- **Attempts saved** for signed-in students: `quiz_attempts` +
  `attempt_answers` rows per finished quiz. Guests can practise; their
  results are shown but not saved (the result screen says so).
- **Mistake Notebook** (`/notebook`): wrong and skipped questions are
  upserted into `mistakes` on every submission; answering a question
  correctly anywhere resolves it. Notebook practice mode replays open
  mistakes and only updates the notebook (no attempt row).
- **Lessons** (`/lessons`): the 25 v1 Bank lesson cards in 5 modules with
  per-user completion stored in `lesson_progress` (same lesson ids as v1),
  and a "take this topic's quiz" link where a matching topic exists.
- **Dashboard** now shows real data: quizzes taken, average score, lessons
  completed (x / 25), open notebook items, and the 5 most recent attempts.
- **Access rules**: `/notebook` and `/quiz/notebook` were added to the
  proxy matcher, so signed-out visitors are redirected to `/login`
  server-side like the dashboard.
- `supabase/schema.sql` added (copy of the applied schema) so the database
  layout is version-controlled with the app.

## Verified

- `npm run lint`, `npx next typegen`, `npx tsc --noEmit`, `npm run build`
  all pass (15 routes).
- Production server smoke-tested against the live database: /practice
  lists topics; Percentage quiz carries 5 questions; Video 1 library quiz
  carries 78 unique questions; Quick Mix carries 20; /notebook redirects
  signed-out visitors to /login.

## Known data issue (needs one SQL run by Rif)

seed.sql was run twice, so the questions table holds 909 rows (everything
duplicated). The app dedupes by question text at read time, so students
never see duplicates, but the database should still be cleaned:
run `cleanup-dedupe.sql`, then `seed-sondhi-part2.sql` (adds the 28
সন্ধি Part 2 questions that never landed; Part 1's 5 are already in).
Both files live with the migration working files (ask Rumi for them).

## Not yet done

- Deploy v2 (Vercel) and point Supabase Auth Site URL at the deployment.
- A signed-in end-to-end test (signup email → quiz → notebook) on the
  deployed URL; locally this needs Rif's own browser + inbox.
- BCS lesson page from v1 (the v2 lessons screen covers the Bank course;
  BCS had a single introductory lesson in v1).

## 2026-12-03 — Session-aware header fix

Rif's live signup test worked (account, saved attempt and 22 notebook
mistakes all landed), but the header always showed লগইন, so being signed in
looked like being logged out. Fix:
- New read-only `GET /auth/me` probe returning the confirmed user's email.
- SiteShell asks /auth/me on navigation: signed-in users get a লগআউট button
  in the header; guests keep the লগইন link.
- /login and /register now redirect confirmed users to /dashboard.
Verified: lint + tsc + build pass; local smoke test /auth/me → null as guest.

## 2026-12-03 — Video lessons ported from v1

Rif pointed out the v1 bank page's video section never made it into v2.
Added lib/study/videos.ts with the same 9 YouTube lectures in order
(শব্দের শ্রেণিবিভাগ → পদ প্রকরণ) and a ভিডিও পাঠ section at the foot of
/lessons; videos with a matching DB topic link straight to that topic's
quiz. Verified locally: /lessons renders 9 embeds.

## 2026-12-03 — Homepage visual pass (stats + course cards)
- Homepage: hero unchanged; below it a live stats strip (total questions, topics,
  25 lessons, 9 videos — all computed from the database/content, no hard-coded
  counts) and two course cards (BCS -> /practice, Bank -> /lessons) using the v1
  photos in public/images/. Sample question section moved below the cards.
- Images uploaded by Rif via GitHub web UI (bcs-course.webp, bank-course.webp,
  study-hero.webp). Rumi removed two accidentally uploaded screenshots.

## 2026-12-03 — Homepage visual pass 2 (showcase carousel + stories)
- Rif approved mockup v2 ("Add both sections"): auto-rotating photo showcase
  (study-hero / bcs-course / bank-course, arrows + dots) under the hero, and a
  student-stories band after the course cards. Stories quotes are SAMPLE text,
  visibly flagged (নমুনা লেখা) in both languages until real student stories
  replace them — copy lives in app/home-text.ts (slides/stories arrays).

## 2026-12-04 — Truth fix: question totals no longer double-count the library
- External review (Claude, via Rif) flagged that the headline 478 counted the
  98 library questions twice: every library text also exists as a topic
  question. Verified against the live DB: 484 rows = 379 distinct questions.
- Root cause: getPracticeIndex keyed its "all texts" set by section+text.
  Fixed to key by text alone; the BCS card now uses a distinct banglaQuestions
  count computed the same way. Live stats strip: 478 -> 379.

## 2026-12-04 — Visual pass 3: professional restructure (mockups v3–v6, Rif-approved)
- Rif's rules honoured: hero untouched (its design lives in app/study.css and
  overrides everything below), demo-first — four mockup rounds reviewed before
  this push; colour grading (cream #f8f7f0 / deep green / gold) kept, plus one
  new accent sampled from the hero workbook: book red #93392a.
- Whole-site animated background (in SiteShell, every page): three drifting
  palette glows + panning light wash + dot texture + eight study icons
  (book/target/notebook/chart/bolt/play/clock/layers) flowing at 8% opacity.
  prefers-reduced-motion disables the motion.
- Dynamic icon set (app/icons.tsx, stroke SVG) in the nav and cards; icons
  lift/tilt/glow on hover. Scroll-reveal wrapper (app/reveal.tsx) fades
  sections up as they enter.
- Homepage reorganised: hero → showcase → stats → course paths (arrow chips)
  → features grid (6 real features) → "how it works" 3 steps → stories →
  CTA band → sample question. Copy in app/home-text.ts (bn + en).
- Professional finish: sticky blurred masthead, glow/gradient buttons,
  gradient stat numbers, and the site's first footer (brand, Explore/Study
  links, copyright). Study-area cards gained hover lift + glow (study.css).
- Verified: lint + tsc + production build pass; local prod smoke test 200 on
  /, /practice, /lessons, /login with all new sections present.

## 2026-12-04 — Course layer (Rif approved the mockup v4, then "Build the course sections now")

- **Courses in code** (`lib/study/courses.ts`): 3 real courses only (Rif removed the Primary/NTRCA coming-soon cards) — ব্যাংক জব কমপ্লিট কোর্স, BCS বাংলা ব্যাকরণ ফাউন্ডেশন, ফ্রি স্টার্টার কোর্স (ধ্বনি + সন্ধি). Syllabus follows the P2A Bangla grammar lecture serial (13 lectures) from Rif's screenshots; lectures without a quiz topic yet show পাঠ + ভিডিও only.
- **≤25 rule (Rif, 2026-12-04)**: no quiz set over 25 questions. `SET_SIZE` in data.ts; topic/library loaders accept a slice; /quiz/topic/[id]?set=N and ?offset=&limit= (সমাস halves 14+14), /quiz/library/[group]?set=N; /practice cards link set 1 + অংশ chips for topics over 25.
- **Pages**: /courses catalogue (filter chips, contents bullets, enrolled progress) + /courses/[slug] detail (hero, যা যা শিখবে, serial syllabus accordion with per-set ✓ from the user's attempt_answers, includes sidebar, services grid). Nav gains কোর্সসমূহ; dashboard gains আমার কোর্স with progress.
- **Enrollments**: new `enrollments` table (schema.sql + dynamic-v2/add-enrollments.sql for Rif to run in the SQL Editor). Reads degrade gracefully until the table exists; enrolling is a server action, duplicates count as success.
- Verified: typegen + tsc + production build pass (18 routes); local prod server — /courses + all 3 detail pages 200 with the real set map (বাক্য 4 sets, সন্ধি topics 2+1+2 sets, library 4+1 sets); /quiz/topic/1?set=2 serves exactly 25 questions vs 78 unsliced.

## 2026-12-04 — Staff phase 1: admin panel + instructor studio (built at Rif's request, functional first)

- **Roles**: profiles.role gains 'instructor' (add-staff.sql); questions gain status (draft/pending/approved/rejected, existing rows default 'approved') + created_by. RLS tightened: students/guests read ONLY approved questions (data.ts also filters status='approved'); instructors insert/edit their own non-live questions; admins get profiles_admin_update for role management. Rif becomes the first admin via the same SQL (update by his auth email).
- **Login** routes by role: admin → /admin, instructor → /studio, student → /dashboard. Proxy matcher guards /admin/* and /studio/*; layouts re-check the role server-side.
- **/admin**: overview (users/questions/attempts/enrollments counts, pending count, content health: duplicate options / missing explanations / AI source computed live), approval queue (approve/reject pending questions), question bank (issue filters dup/noexp/ai), users & roles (promote/demote, self-lockout guarded).
- **/studio**: my questions with status counts + list, question builder form (topic, 4 options, correct radio, explanation, source; draft or submit — admins may publish directly), edit page for own non-live questions.
- **Speed fix** (from the course recheck): course pages no longer download full options payloads for set building (fetchQuestionIds: id+text only) and lecture/course progress loads in parallel — first-click blank-main waits should shrink.
- Verified: typegen + tsc + production build pass; guest /admin → 307 to /login locally. Live verification follows Rif running add-staff.sql, then the push.
