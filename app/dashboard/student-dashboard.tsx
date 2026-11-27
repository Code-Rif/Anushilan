"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logout } from "../auth/actions";
import { useCopy } from "../site-shell";
import { quizzes } from "@/lib/quiz/catalog";
import "./practice.css";

type Attempt = { id: string; date: string; title: { bn: string; en: string }; total: number; score: number };

export default function StudentDashboard({ email, attempts }: { email: string; attempts: Attempt[] | null }) {
  const { t, language } = useCopy();
  const date = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "Asia/Dhaka" });
  const number = new Intl.NumberFormat(language);
  const [state, action, pending] = useActionState(logout, undefined);
  return <main className="frame dashboard-main">
    <h1>{t.dashboard}</h1>
    <section className="account-bar">
      <div><h2>{t.account}</h2><strong dir="auto">{email}</strong></div>
      <form action={action}><button className="button outline" disabled={pending}>{pending ? t.pending : t.logout}</button>
        {state?.failed && <p className="notice" role="alert">{t.logoutError}</p>}</form>
    </section>
    <div className="dashboard-grid">
      <section className="practice-invite"><h2>{t.chooseTopic}</h2><p>{t.quizIntro}</p>
        <div className="topic-links">{quizzes.map(quiz => <Link key={quiz.key}
          href={"/dashboard/practice?topic=" + quiz.key} prefetch={false} className="button primary">
          {quiz.title[language]}</Link>)}</div>
      </section>
      <section><h2>{t.history}</h2>
        {attempts === null ? <p role="alert">{t.historyError}</p> : attempts.length === 0 ? <p>{t.emptyHistory}</p> :
          <ul className="result-list">{attempts.map(attempt => <li key={attempt.id}>
            <Link href={"/dashboard/practice?attempt=" + attempt.id}>
              <span><strong>{attempt.title[language]}</strong><time dateTime={attempt.date}>{date.format(new Date(attempt.date))}</time></span>
              <b>{number.format(attempt.score)} / {number.format(attempt.total)}</b>
            </Link>
          </li>)}</ul>}
      </section>
    </div>
  </main>;
}
