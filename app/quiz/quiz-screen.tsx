"use client";

import type { QuizData } from "@/lib/study/data";
import { useCopy } from "../_components/site-shell";
import QuizRunner from "./quiz-runner";
import "../study.css";

// Shared shell for every quiz route: a title plus the runner, or the
// empty state when the set has no questions yet.
export default function QuizScreen({ quiz }: { quiz: QuizData | null }) {
  const { t } = useCopy();
  return (
    <main className="frame quiz-main">
      {quiz && quiz.questions.length > 0 ? (
        <>
          <h1 className="quiz-title">{quiz.title}</h1>
          <QuizRunner quiz={quiz} />
        </>
      ) : (
        <>
          <h1 className="quiz-title">{quiz?.title ?? t.practiceNav}</h1>
          <p className="quiz-empty">{t.emptyQuiz}</p>
        </>
      )}
    </main>
  );
}
