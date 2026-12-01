# অনুশীলন · Anushilan

Bangla-first government job exam preparation. Open `/practice` to choose from nine five-question maths sets, or `/mock-test` for a mixed paper drawn from the three foundation topics. Each question has a worked solution in Bangla and English. Signed-in students can save attempts from their dashboard and review their ten most recent results.

## Try the MVP

Run `npm ci` and `npm run dev`, then open [free practice](http://localhost:3000/practice). Guest practice works without Supabase configuration and keeps answers for the current page visit. The [module handoff](content/README.md) lists the published sets and explains how to add another topic independently.

## Student account setup

1. Install dependencies with `npm ci`.
2. In `.env.local`, set `NEXT_PUBLIC_SUPABASE_URL` to your Supabase Project URL and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to its publishable key. The tracked `.env.example` shows the format.
3. In Supabase Authentication, allow new signups, enable the Email provider, and turn on **Confirm email**.
4. Under **URL Configuration**, set **Site URL** to `http://localhost:3000` for local testing.
5. Keep the default signup and password recovery email templates. Open each email link in the browser profile that requested it so Anushilan can complete the code exchange. Students can request recovery at `/forgot-password` and choose their new password after following the email link.

6. For hosted projects using Supabase’s default sender, test with a project team member’s email address. To send confirmation emails to other students, configure custom SMTP in Supabase. [Supabase email delivery](https://supabase.com/docs/guides/auth/auth-smtp)

7. For a new Supabase project, apply the SQL files in `supabase/migrations` in order. The quiz uses the authenticated student's session to save and read attempts.

Run `npm run dev` and open [Anushilan locally](http://localhost:3000). Restart the server after changing the public Supabase values. For a production build, use the deployment’s HTTPS Site URL and set the public values before building.

## Verification

```sh
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

## Student journey

Open the free sample or register with an email and password. The confirmation link establishes a cookie session and opens the dashboard. Choose a practice topic, answer all five questions, and submit to see the score and worked solutions. After logging out and signing back in, open any of the ten most recent results to review it again. Scores are calculated from the saved choices and the matching version in `lib/quiz/catalog.ts`.
