import { notFound } from "next/navigation";
import { findQuiz, quizzes } from "@/lib/quiz/catalog";
import GuestPractice from "../guest-practice";

export function generateStaticParams() {
  return quizzes.map(quiz => ({ topic: quiz.key }));
}

export default async function TopicPage({ params }: PageProps<"/practice/[topic]">) {
  const quiz = findQuiz((await params).topic);
  if (!quiz) notFound();
  return <GuestPractice quiz={quiz} />;
}
