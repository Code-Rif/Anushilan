"use client";

import { useState } from "react";
import { quizzes } from "@/lib/quiz/catalog";
import { useCopy } from "../site-shell";
import PracticeSheet from "./practice-sheet";

export default function GuestPracticePage() {
  const [quiz, setQuiz] = useState<(typeof quizzes)[number]>(quizzes[0]);
  const { t, language } = useCopy();
  return <>
    <nav className="frame topic-picker" aria-label={t.chooseTopic}>
      {quizzes.map(item => <button type="button" key={item.key}
        aria-pressed={item.key === quiz.key} className="button outline"
        onClick={() => setQuiz(item)}>{item.title[language]}</button>)}
    </nav>
    <PracticeSheet key={quiz.key} quiz={quiz} guest />
  </>;
}
