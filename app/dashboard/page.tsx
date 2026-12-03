import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import { getDashboardStats } from "@/lib/study/data";
import StudentDashboard from "./student-dashboard";

export const metadata = { title: "ড্যাশবোর্ড | অনুশীলন" };

async function Account() {
  const client = await createAuthClient({ readOnly: true });
  if (!client) redirect("/login");
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user?.email || !user.email_confirmed_at) redirect("/login");
  const stats = await getDashboardStats(user.id);
  return <StudentDashboard email={user.email} stats={stats} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <Account />
    </Suspense>
  );
}
