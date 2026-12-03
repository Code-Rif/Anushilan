"use client";

import Link from "next/link";
import type { LibrarySummary, TopicSummary } from "@/lib/study/data";
import { useCopy } from "../site-shell";
import "../study.css";

export default function PracticeScreen({
  topics,
  library,
}: {
  topics: TopicSummary[];
  library: LibrarySummary[];
}) {
  const { language, t } = useCopy();
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  return (
    <main className="frame practice-main">
      <h1>{t.practiceTitle}</h1>
      <p className="practice-intro">{t.practiceIntro}</p>

      <section aria-labelledby="topics-heading">
        <h2 id="topics-heading">{t.topicsHeading}</h2>
        <div className="practice-grid">
          {topics.map((topic) => (
            <article key={topic.id} className="practice-card">
              <h3>{topic.name}</h3>
              <p>
                {format.format(topic.count)} {t.questionsWord}
              </p>
              <Link className="text-link" href={`/quiz/topic/${topic.id}`}>
                {t.startQuiz} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
          <article className="practice-card is-featured">
            <h3>{t.quickMixTitle}</h3>
            <p>{t.quickMixDesc}</p>
            <Link className="text-link" href="/quiz/quick">
              {t.startQuiz} <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      <section aria-labelledby="library-heading">
        <h2 id="library-heading">{t.libraryHeading}</h2>
        <div className="practice-grid">
          {library.map((entry) => (
            <article key={entry.slug} className="practice-card">
              <h3>{entry.group}</h3>
              <p>
                {format.format(entry.count)} {t.questionsWord}
              </p>
              <Link className="text-link" href={`/quiz/library/${entry.slug}`}>
                {t.startQuiz} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
