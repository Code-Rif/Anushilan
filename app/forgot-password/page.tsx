import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/study/data";
import { ForgotPasswordForm } from "../auth/recovery-form";

export const metadata = { title: "পাসওয়ার্ড ভুলে গেছো | অনুশীলন" };

async function Gate() {
  // Already signed in? A reset link makes no sense — go to the dashboard.
  if (await getCurrentUser()) redirect("/dashboard");
  return <ForgotPasswordForm />;
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<ForgotPasswordForm />}>
      <Gate />
    </Suspense>
  );
}
