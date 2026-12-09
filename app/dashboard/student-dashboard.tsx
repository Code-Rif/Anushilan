"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logout } from "../auth/actions";
import type { DashboardStats, DashboardTopicFocus } from "@/lib/study/data";
import { courseBySlug } from "@/lib/study/courses";
import { lessons } from "@/lib/study/lessons";
import { useCopy } from "../site-shell";
import "../study.css";

export default function StudentDashboard({
  email,
  stats,
  myCourses,
  focus,
}: {
  email: string;
  stats: DashboardStats | null;
  myCourses: { slug: string; percent: number }[];
  focus: DashboardTopicFocus | null;
}) {
  const { language, t } = useCopy();
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const dateFormat = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", {
    dateStyle: "medium",
  });
  const [state, action, pending] = useActionState(logout, undefined);
  return (
    <main className="frame dashboard-main">
      <h1>{t.dashboard}</h1>
      <section className="account-bar">
        <div>
          <h2>{t.account}</h2>
          <strong dir="auto">{email}</strong>
        </div>
        <form action={action}>
          <button className="button outline" disabled={pending}>
            {pending ? t.pending : t.logout}
          </button>
          {state?.failed && (
            <p className="notice" role="alert">
              {t.logoutError}
            </p>
          )}
        </form>
      </section>

      <div className="stat-grid">
        <section>
          <strong>{format.format(stats?.attempts ?? 0)}</strong>
          <span>{t.attemptsLabel}</span>
        </section>
        <section>
          <strong>
            {stats?.averagePercent !== null && stats?.averagePercent !== undefined
              ? `${format.format(stats.averagePercent)}%`
              : "—"}
          </strong>
          <span>{t.avgScoreLabel}</span>
        </section>
        <section>
          <strong>
            {format.format(stats?.lessonsDone ?? 0)} / {format.format(lessons.length)}
          </strong>
          <span>{t.lessonsLabel}</span>
        </section>
        <section>
          <strong>{format.format(stats?.openMistakes ?? 0)}</strong>
          <span>{t.mistakesLabel}</span>
        </section>
      </div>

      {myCourses.length > 0 && (
        <section className="my-courses">
          <h2>{t.myCoursesTitle}</h2>
          <ul className="my-course-list">
            {myCourses.map((entry) => {
              const course = courseBySlug(entry.slug);
              if (!course) return null;
              return (
                <li key={entry.slug}>
                  <span>{language === "bn" ? course.titleBn : course.titleEn}</span>
                  <span className="course-bar">
                    <i style={{ width: `${entry.percent}%` }} />
                  </span>
                  <span>{format.format(entry.percent)}%</span>
                  <Link className="text-link" href={`/courses/${entry.slug}`}>
                    {t.continueCourse} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {focus && (
        <section className="focus-topics">
          <h2>{t.focusTitle}</h2>
          {focus.ranked.length === 0 && focus.learning.length === 0 ? (
            <>
              <p>{t.focusEmpty}</p>
              <Link href="/practice" className="text-link">
                {t.practiceNav} <span aria-hidden="true">→</span>
              </Link>
            </>
          ) : (
            <>
              {focus.spotlight.length > 0 && (
                <div className="focus-spotlight">
                  {focus.spotlight.map((entry) => (
                    <article key={entry.topicId} className="focus-card">
                      <h3>{entry.name}</h3>
                      <strong>{format.format(entry.percent ?? 0)}%</strong>
                      <span>
                        {format.format(entry.answered)}
                        {t.focusAnswered} · {format.format(entry.correct)} {t.correctAnswer}
                      </span>
                      <Link className="text-link" href={`/quiz/topic/${entry.topicId}`}>
                        {t.practiceTopic} <span aria-hidden="true">→</span>
                      </Link>
                    </article>
                  ))}
                </div>
              )}
              {focus.ranked.length > 0 && (
                <ul className="focus-list">
                  {focus.ranked.map((entry) => (
                    <li key={entry.topicId}>
                      <span className="focus-name">{entry.name}</span>
                      <span className="course-bar focus-bar">
                        <i style={{ width: `${entry.percent ?? 0}%` }} />
                      </span>
                      <span className="focus-num">
                        {format.format(entry.percent ?? 0)}% · {format.format(entry.answered)}
                        {t.focusAnswered}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {focus.learning.length > 0 && (
                <ul className="focus-learning">
                  {focus.learning.map((entry) => (
                    <li key={entry.topicId}>
                      <span>{entry.name}</span>
                      <span>
                        {format.format(entry.answered)}
                        {t.focusAnswered} · {t.focusKeepPracticing}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="focus-note">{t.focusFootnote}</p>
            </>
          )}
        </section>
      )}

      <div className="dashboard-grid">
        <section>
          <h2>{t.exams}</h2>
          {stats && stats.recent.length > 0 ? (
            <ul className="recent-list">
              {stats.recent.map((attempt) => (
                <li key={attempt.id}>
                  <span>{attempt.label}</span>
                  <span>
                    {format.format(attempt.correct)}/{format.format(attempt.total)} ·{" "}
                    {dateFormat.format(new Date(attempt.createdAt))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t.noExams}</p>
          )}
          {stats && stats.attempts > 0 && <p>{t.historyCapNote}</p>}
          <Link href="/practice" className="text-link">
            {t.practiceNav} <span aria-hidden="true">→</span>
          </Link>
        </section>
        <section>
          <h2>{t.progress}</h2>
          <p>
            {t.lessonsLabel}: {format.format(stats?.lessonsDone ?? 0)} / {format.format(lessons.length)}
            {" · "}
            {t.mistakesLabel}: {format.format(stats?.openMistakes ?? 0)}
          </p>
          <p>
            <Link href="/lessons" className="text-link">
              {t.lessonsNav} <span aria-hidden="true">→</span>
            </Link>{" "}
            <Link href="/notebook" className="text-link">
              {t.notebookNav} <span aria-hidden="true">→</span>
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
