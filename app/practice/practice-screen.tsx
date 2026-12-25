"use client";

import { useState } from "react";
import Link from "next/link";
import type { LibrarySummary, SubjectSummary } from "@/lib/study/data";
import { SET_SIZE } from "@/lib/study/quiz-core";
import { subjectForSlug } from "@/lib/study/subjects";
import { subjectIcons } from "../icons";
import { useCopy } from "../site-shell";
import { papersText } from "../papers-text";
import "../study.css";

// B Glow subject cards (Rif-approved mockup, 2026-12-25): icon tile,
// question/topic counts, topic pills with a "+Nটি আরও" expander, one big
// gold অনুশীলন button and a টপিক তালিকা link that expands the full pill
// list inline (no topic-list page exists). Pills link to the topic quiz.
const VISIBLE_PILLS = 6;

function SubjectCard({ subject }: { subject: SubjectSummary }) {
  const { language, t } = useCopy();
  const [expanded, setExpanded] = useState(false);
  const meta = subjectForSlug(subject.slug);
  if (!meta) return null;
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const Icon = subjectIcons[subject.slug];
  const sets = Math.max(1, Math.ceil(subject.count / SET_SIZE));
  const extra = subject.topics.length - VISIBLE_PILLS;
  const visibleTopics = expanded ? subject.topics : subject.topics.slice(0, VISIBLE_PILLS);
  return (
    <article className="subject-card">
      <div className="subject-card-top">
        {Icon && (
          <span className="subject-icon" aria-hidden="true">
            <Icon />
          </span>
        )}
        <div className="subject-card-head">
          <h3>{language === "bn" ? meta.bn : meta.en}</h3>
          <p className="subject-meta">
            <strong>
              {format.format(subject.count)}
              {t.countSuffix} {t.questionsWord}
            </strong>
            <span className="subject-dot" aria-hidden="true">
              •
            </span>
            {format.format(subject.topics.length)}
            {t.countSuffix} {t.topicsWord}
          </p>
        </div>
      </div>
      {subject.topics.length > 1 && (
        <div className="subject-pills">
          {visibleTopics.map((topic) => (
            <Link key={topic.id} className="subject-pill" href={`/quiz/topic/${topic.id}`}>
              {topic.name}
            </Link>
          ))}
          {extra > 0 && (
            <button
              type="button"
              className="subject-more"
              aria-expanded={expanded}
              onClick={() => setExpanded((open) => !open)}
            >
              {expanded ? t.showLess : `+${format.format(extra)}${t.moreTopics}`}
            </button>
          )}
        </div>
      )}
      {expanded && sets > 1 && (
        <span className="set-links">
          {Array.from({ length: sets }, (_, i) => (
            <Link key={i} href={`/quiz/subject/${subject.slug}?set=${i + 1}`}>
              {t.setWord} {format.format(i + 1)}
            </Link>
          ))}
        </span>
      )}
      <div className="subject-actions">
        <Link
          className="subject-practice-btn"
          href={sets > 1 ? `/quiz/subject/${subject.slug}?set=1` : `/quiz/subject/${subject.slug}`}
        >
          {t.startPractice}
        </Link>
        <button
          type="button"
          className="subject-topic-link"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {t.topicList}
        </button>
      </div>
    </article>
  );
}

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
        <div className="subject-grid">
          {subjects.map((subject) => (
            <SubjectCard key={subject.slug} subject={subject} />
          ))}
        </div>
        <div className="quickmix-strip">
          <p>
            <strong>{t.quickMixTitle}</strong> — {t.quickMixDesc}
          </p>
          <Link className="subject-practice-btn is-compact" href="/quiz/quick">
            {t.startPractice}
          </Link>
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
