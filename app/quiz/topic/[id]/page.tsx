import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SET_SIZE, loadTopicQuiz, type QuizSlice } from "@/lib/study/data";
import QuizScreen from "../../quiz-screen";

export const instant = false;

export const metadata = { title: "কুইজ | অনুশীলন" };

function bn(n: number): string {
  return new Intl.NumberFormat("bn-BD", { useGrouping: false }).format(n);
}

// Quiz sets: ?set=N serves chunk N (at most SET_SIZE questions, Rif's
// rule); ?offset=&limit= serves an explicit range (lecture halves).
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

async function TopicQuiz({
  id,
  searchParams,
}: {
  id: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const topicId = Number.parseInt(id, 10);
  if (!Number.isInteger(topicId) || topicId <= 0) notFound();
  const quiz = await loadTopicQuiz(topicId, sliceFrom(await searchParams));
  if (!quiz) notFound();
  return <QuizScreen quiz={quiz} />;
}

export default async function TopicQuizPage(props: PageProps<"/quiz/topic/[id]">) {
  const { id } = await props.params;
  return (
    <Suspense fallback={null}>
      <TopicQuiz id={id} searchParams={props.searchParams} />
    </Suspense>
  );
}
