import { Suspense } from "react";
import { notFound } from "next/navigation";
import { loadPaperQuiz } from "@/lib/study/data";
import QuizScreen from "../../quiz-screen";

export const instant = false;

export const metadata = { title: "কুইজ | অনুশীলন" };

async function PaperQuiz({ id }: { id: string }) {
  const paperId = Number.parseInt(id, 10);
  if (!Number.isInteger(paperId) || paperId <= 0) notFound();
  const quiz = await loadPaperQuiz(paperId);
  if (!quiz) notFound();
  return <QuizScreen quiz={quiz} />;
}

export default async function PaperQuizPage(props: PageProps<"/quiz/paper/[id]">) {
  const { id } = await props.params;
  return (
    <Suspense fallback={null}>
      <PaperQuiz id={id} />
    </Suspense>
  );
}
