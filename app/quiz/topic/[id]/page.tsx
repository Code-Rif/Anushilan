import { Suspense } from "react";
import { notFound } from "next/navigation";
import { loadTopicQuiz } from "@/lib/study/data";
import QuizScreen from "../../quiz-screen";

export const instant = false;

export const metadata = { title: "কুইজ | অনুশীলন" };

async function TopicQuiz({ id }: { id: string }) {
  const topicId = Number.parseInt(id, 10);
  if (!Number.isInteger(topicId) || topicId <= 0) notFound();
  const quiz = await loadTopicQuiz(topicId);
  if (!quiz) notFound();
  return <QuizScreen quiz={quiz} />;
}

export default async function TopicQuizPage(props: PageProps<"/quiz/topic/[id]">) {
  const { id } = await props.params;
  return (
    <Suspense fallback={null}>
      <TopicQuiz id={id} />
    </Suspense>
  );
}
