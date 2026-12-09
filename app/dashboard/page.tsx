import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import { courseBySlug } from "@/lib/study/courses";
import { getCourseSetProgress } from "@/lib/study/course-data";
import { getDashboardStats, getEnrollments, getTopicFocus } from "@/lib/study/data";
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
  const focus = await getTopicFocus(user.id);
  const enrollments = (await getEnrollments(user.id)) ?? [];
  const myCourses: { slug: string; percent: number }[] = [];
  for (const slug of enrollments) {
    const course = courseBySlug(slug);
    if (!course) continue;
    const progress = await getCourseSetProgress(course, user.id);
    myCourses.push({
      slug,
      percent: progress.totalSets > 0 ? Math.round((progress.doneSets / progress.totalSets) * 100) : 0,
    });
  }
  return <StudentDashboard email={user.email} stats={stats} myCourses={myCourses} focus={focus} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <Account />
    </Suspense>
  );
}
