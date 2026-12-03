import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser, loadNotebookQuiz } from "@/lib/study/data";
import QuizScreen from "../quiz-screen";

export const metadata = { title: "ভুলের খাতা কুইজ | অনুশীলন" };

async function NotebookQuiz() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const quiz = await loadNotebookQuiz(user.id);
  return <QuizScreen quiz={quiz} />;
}

export default function NotebookQuizPage() {
  return (
    <Suspense fallback={null}>
      <NotebookQuiz />
    </Suspense>
  );
}
