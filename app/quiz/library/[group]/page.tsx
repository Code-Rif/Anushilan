import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SET_SIZE, libraryGroupForSlug, loadLibraryQuiz, type QuizSlice } from "@/lib/study/data";
import QuizScreen from "../../quiz-screen";

export const instant = false;

export const metadata = { title: "MCQ লাইব্রেরি কুইজ | অনুশীলন" };

function bn(n: number): string {
  return new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(n);
}

async function LibraryQuiz({
  group,
  searchParams,
}: {
  group: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const libraryGroup = libraryGroupForSlug(group);
  if (!libraryGroup) notFound();
  const params = await searchParams;
  const raw = Array.isArray(params.set) ? params.set[0] : params.set;
  const set = raw ? Number.parseInt(raw, 10) : NaN;
  const slice: QuizSlice | undefined =
    Number.isInteger(set) && set >= 1
      ? { offset: (set - 1) * SET_SIZE, limit: SET_SIZE, suffix: ` · সেট ${bn(set)}` }
      : undefined;
  const quiz = await loadLibraryQuiz(libraryGroup, slice);
  if (!quiz) notFound();
  return <QuizScreen quiz={quiz} />;
}

export default async function LibraryQuizPage(props: PageProps<"/quiz/library/[group]">) {
  const { group } = await props.params;
  return (
    <Suspense fallback={null}>
      <LibraryQuiz group={group} searchParams={props.searchParams} />
    </Suspense>
  );
}
