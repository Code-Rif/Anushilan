import { notFound } from "next/navigation";
import { quizzes, findQuiz } from "@/lib/quiz/catalog";
import RevisionNote from "./revision-note";

export function generateStaticParams() {
  return quizzes.map(quiz => ({ topic: quiz.key }));
}

export default async function NotePage({ params }: PageProps<"/notes/[topic]">) {
  const quiz = findQuiz((await params).topic);
  if (!quiz) notFound();
  return <RevisionNote topic={quiz.key} title={quiz.title} />;
}
