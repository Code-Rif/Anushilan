import { Suspense } from "react";
import { loadQuickMixQuiz } from "@/lib/study/data";
import QuizScreen from "../quiz-screen";

export const metadata = { title: "কুইক মিক্স | অনুশীলন" };

async function QuickMix() {
  const quiz = await loadQuickMixQuiz();
  return <QuizScreen quiz={quiz} />;
}

export default function QuickMixPage() {
  return (
    <Suspense fallback={null}>
      <QuickMix />
    </Suspense>
  );
}
