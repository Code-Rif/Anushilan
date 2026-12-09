import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SET_SIZE, loadSubjectQuiz, type QuizSlice } from "@/lib/study/data";
import { subjectForSlug } from "@/lib/study/subjects";
import QuizScreen from "../../quiz-screen";

export const instant = false;

export const metadata = { title: "বিষয়ভিত্তিক কুইজ | অনুশীলন" };

function bn(n: number): string {
  return new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(n);
}

// Quiz sets, same contract as topic quizzes: ?set=N serves chunk N (at
// most SET_SIZE questions, Rif's rule); ?offset=&limit= serves an
// explicit range.
function sliceFrom(params: Record<string, string | string[] | undefined>): QuizSlice | undefined {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const setRaw = one(params.set);
  if (setRaw) {
    const set = Number.parseInt(setRaw, 10);
    if (Number.isInteger(set) && set >= 1) {
      return { offset: (set - 1) * SET_SIZE, limit: SET_SIZE, suffix: ` · সেট ${bn(set)}` };
    }
  }
  const offsetRaw = one(params.offset);
  const limitRaw = one(params.limit);
  if (offsetRaw !== undefined && limitRaw !== undefined) {
    const offset = Number.parseInt(offsetRaw, 10);
    const limit = Number.parseInt(limitRaw, 10);
    if (Number.isInteger(offset) && offset >= 0 && Number.isInteger(limit) && limit >= 1 && limit <= SET_SIZE) {
      return { offset, limit, suffix: "" };
    }
  }
  return undefined;
}

async function SubjectQuiz({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!subjectForSlug(slug)) notFound();
  const quiz = await loadSubjectQuiz(slug, sliceFrom(await searchParams));
  if (!quiz) notFound();
  return <QuizScreen quiz={quiz} />;
}

export default async function SubjectQuizPage(props: PageProps<"/quiz/subject/[slug]">) {
  const { slug } = await props.params;
  return (
    <Suspense fallback={null}>
      <SubjectQuiz slug={slug} searchParams={props.searchParams} />
    </Suspense>
  );
}
