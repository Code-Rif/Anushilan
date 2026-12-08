import { Suspense } from "react";
import { createAuthClient } from "@/lib/supabase/server";
import { ResetLinkExpired, ResetPasswordForm } from "../auth/recovery-form";

export const metadata = { title: "নতুন পাসওয়ার্ড | অনুশীলন" };

async function Gate() {
  // The emailed link leaves a session behind at /auth/confirm. Without one
  // the link was invalid or has expired, so offer a fresh link instead of a
  // form that could never succeed.
  const client = await createAuthClient({ readOnly: true });
  const user = client ? (await client.auth.getUser()).data.user : null;
  return user ? <ResetPasswordForm /> : <ResetLinkExpired />;
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordForm />}>
      <Gate />
    </Suspense>
  );
}
