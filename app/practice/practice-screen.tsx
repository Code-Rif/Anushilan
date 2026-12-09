"use client";

import Link from "next/link";
import type { LibrarySummary, SubjectSummary } from "@/lib/study/data";
import { SET_SIZE } from "@/lib/study/quiz-core";
import { subjectForSlug } from "@/lib/study/subjects";
import { useCopy } from "../site-shell";
import { papersText } from "../papers-text";
import "../study.css";

export default function PracticeScreen({
  subjects,
  library,
}: {
  subjects: SubjectSummary[];
  library: LibrarySummary[];
}) {
  const { language, t } = useCopy();
  const archive = papersText[language];
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  return (
    <main className="frame practice-main">
      <h1>{t.practiceTitle}</h1>
      <p className="practice-intro">{t.practiceIntro}</p>

      <section aria-labelledby="subjects-heading">
        <h2 id="subjects-heading">{t.subjectsHeading}</h2>
        <div className="practice-grid">
          {subjects.map((subject) => {
            const meta = subjectForSlug(subject.slug);
            if (!meta) return null;
            const sets = Math.max(1, Math.ceil(subject.count / SET_SIZE));
            return (
              <article key={subject.slug} className="practice-card">
                <h3>{language === "bn" ? meta.bn : meta.en}</h3>
                <p>
                  {format.format(subject.count)} {t.questionsWord}
                </p>
                <Link
                  className="text-link"
                  href={sets > 1 ? `/quiz/subject/${subject.slug}?set=1` : `/quiz/subject/${subject.slug}`}
                >
                  {t.startQuiz} <span aria-hidden="true">→</span>
                </Link>
                {sets > 1 && (
                  <span className="set-links">
                    {Array.from({ length: sets }, (_, i) => (
                      <Link key={i} href={`/quiz/subject/${subject.slug}?set=${i + 1}`}>
                        {t.setWord} {format.format(i + 1)}
                      </Link>
                    ))}
                  </span>
                )}
              </article>
            );
          })}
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
          {library.map((entry) => {
            const sets = Math.max(1, Math.ceil(entry.count / SET_SIZE));
            return (
              <article key={entry.slug} className="practice-card">
                <h3>{entry.group}</h3>
                <p>
                  {format.format(entry.count)} {t.questionsWord}
                </p>
                <Link
                  className="text-link"
                  href={sets > 1 ? `/quiz/library/${entry.slug}?set=1` : `/quiz/library/${entry.slug}`}
                >
                  {t.startQuiz} <span aria-hidden="true">→</span>
                </Link>
                {sets > 1 && (
                  <span className="set-links">
                    {Array.from({ length: sets }, (_, i) => (
                      <Link key={i} href={`/quiz/library/${entry.slug}?set=${i + 1}`}>
                        {t.setWord} {format.format(i + 1)}
                      </Link>
                    ))}
                  </span>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="archive-heading">
        <h2 id="archive-heading">{archive.practiceCardTitle}</h2>
        <div className="practice-grid">
          <article className="practice-card is-featured">
            <h3>{archive.practiceCardTitle}</h3>
            <p>{archive.practiceCardDesc}</p>
            <Link className="text-link" href="/papers">
              {archive.practiceCardLink} <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
}
