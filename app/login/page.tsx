import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/study/data";
import AuthForm from "../auth/auth-form";

export const metadata = { title: "লগইন | অনুশীলন" };

async function Gate() {
  // Already signed in? The login form makes no sense — go to the dashboard.
  if (await getCurrentUser()) redirect("/dashboard");
  return <AuthForm mode="login" />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <Gate />
    </Suspense>
  );
}
