# অনুশীলন · Anushilan

Bangla-first government job exam preparation. The homepage includes a free math question. A confirmed student can sign in at `/login` and open `/dashboard`.

## Local setup

1. Install dependencies with `npm ci`.
2. In `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL` to your Supabase Project URL and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to its publishable key. The tracked `.env.example` shows the format.
3. In Supabase Authentication, allow new signups, enable the Email provider, and turn on **Confirm email**.
4. Under **URL Configuration**, set **Site URL** to `http://localhost:3000` for local testing.
5. Keep the default **Confirm signup** email template. Open its link on the same PC and in the same browser profile used to register so Anushilan can complete the code exchange.

6. For hosted projects using Supabase’s default sender, test with a project team member’s email address. To send confirmation emails to other students, configure custom SMTP in Supabase. [Supabase email delivery](https://supabase.com/docs/guides/auth/auth-smtp)

Run `npm run dev` and open [Anushilan locally](http://localhost:3000). Restart the server after changing the public Supabase values. For a production build, use the deployment’s HTTPS Site URL and set the public values before building.

## Verification

```sh
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

## Student journey

Open the sample question or register with an email and password. The confirmation link establishes a cookie session and opens the dashboard. After logging out, the same student can log back in with their password. Students can practise topic quizzes, the MCQ library and a Quick Mix from /practice; signed-in students get saved attempts, a Mistake Notebook (/notebook) for wrong or skipped questions, and lesson progress (/lessons) — all reflected on the dashboard. See docs/merge-build-log.md for the feature-port status.
