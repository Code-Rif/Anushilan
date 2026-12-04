import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCourseView } from "@/lib/study/course-data";
import { courseBySlug } from "@/lib/study/courses";
import { getCurrentUser } from "@/lib/study/data";
import CourseDetail from "./course-detail";

export const instant = false;

export async function generateMetadata(props: PageProps<"/courses/[slug]">) {
  const { slug } = await props.params;
  const course = courseBySlug(slug);
  return { title: course ? `${course.titleBn} | অনুশীলন` : "কোর্স | অনুশীলন" };
}

async function Detail({ slug }: { slug: string }) {
  if (!courseBySlug(slug)) notFound();
  const user = await getCurrentUser();
  const view = await getCourseView(slug, user?.id ?? null);
  if (!view) notFound();
  return <CourseDetail view={view} signedIn={user !== null} />;
}

export default async function CourseDetailPage(props: PageProps<"/courses/[slug]">) {
  const { slug } = await props.params;
  return (
    <Suspense fallback={null}>
      <Detail slug={slug} />
    </Suspense>
  );
}
