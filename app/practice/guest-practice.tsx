"use client";

import Link from "next/link";
import { quizzes } from "@/lib/quiz/catalog";
import { useCopy } from "../site-shell";
import PracticeSheet from "./practice-sheet";

export default function GuestPractice({ quiz }: { quiz: (typeof quizzes)[number] }) {
  const { t, language } = useCopy();
  return <>
    <nav className="frame topic-picker" aria-label={t.chooseTopic}>
      {quizzes.map(item => <Link key={item.key} href={"/practice/" + item.key}
        aria-current={item.key === quiz.key ? "page" : undefined} className="button outline">
        {item.title[language]}</Link>)}
    </nav>
    <PracticeSheet key={quiz.key} quiz={quiz} guest />
  </>;
}
