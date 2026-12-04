import { Suspense } from "react";
import { COURSES } from "@/lib/study/courses";
import { getCourseSetProgress } from "@/lib/study/course-data";
import { getCurrentUser, getEnrollments } from "@/lib/study/data";
import CoursesScreen, { type CourseCardData } from "./courses-screen";

export const metadata = { title: "কোর্সসমূহ | অনুশীলন" };

async function Catalogue() {
  const user = await getCurrentUser();
  const enrollments = user ? await getEnrollments(user.id) : null;
  const cards: CourseCardData[] = await Promise.all(
    COURSES.map(async (course) => {
      const progress = await getCourseSetProgress(course, user?.id ?? null);
      return {
        course,
        totalSets: progress.totalSets,
        totalQuestions: progress.totalQuestions,
        doneSets: progress.doneSets,
        enrolled: enrollments?.includes(course.slug) ?? false,
      };
    }),
  );
  return <CoursesScreen cards={cards} />;
}

export default function CoursesPage() {
  return (
    <Suspense fallback={null}>
      <Catalogue />
    </Suspense>
  );
}
