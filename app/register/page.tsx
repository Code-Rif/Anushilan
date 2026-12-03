import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/study/data";
import AuthForm from "../auth/auth-form";

export const metadata = { title: "অ্যাকাউন্ট খোলো | অনুশীলন" };

async function Gate() {
  // Already signed in? Skip the register form — go to the dashboard.
  if (await getCurrentUser()) redirect("/dashboard");
  return <AuthForm mode="register" />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthForm mode="register" />}>
      <Gate />
    </Suspense>
  );
}
