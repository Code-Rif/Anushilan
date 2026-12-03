import { Suspense } from "react";
import { notFound } from "next/navigation";
import { libraryGroupForSlug, loadLibraryQuiz } from "@/lib/study/data";
import QuizScreen from "../../quiz-screen";

export const instant = false;

export const metadata = { title: "MCQ লাইব্রেরি কুইজ | অনুশীলন" };

async function LibraryQuiz({ group }: { group: string }) {
  const libraryGroup = libraryGroupForSlug(group);
  if (!libraryGroup) notFound();
  const quiz = await loadLibraryQuiz(libraryGroup);
  if (!quiz) notFound();
  return <QuizScreen quiz={quiz} />;
}

export default async function LibraryQuizPage(props: PageProps<"/quiz/library/[group]">) {
  const { group } = await props.params;
  return (
    <Suspense fallback={null}>
      <LibraryQuiz group={group} />
    </Suspense>
  );
}
