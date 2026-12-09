"use client";

import Link from "next/link";
import type { NotebookEntry } from "@/lib/study/data";
import { useCopy } from "../site-shell";
import ProvenanceBadges from "../quiz/provenance-badges";
import "../study.css";

export default function NotebookScreen({ entries }: { entries: NotebookEntry[] }) {
  const { t } = useCopy();
  return (
    <main className="frame practice-main">
      <h1>{t.notebookTitle}</h1>
      <p className="practice-intro">{t.notebookIntro}</p>
      {entries.length === 0 ? (
        <p className="quiz-empty">{t.noMistakes}</p>
      ) : (
        <>
          <p>
            <Link className="button primary" href="/quiz/notebook">
              {t.practiceMistakes} <span aria-hidden="true">→</span>
            </Link>
          </p>
          <div className="notebook-list">
            {entries.map((entry) => (
              <article key={entry.questionId} className="review-item">
                {entry.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="question-figure" src={entry.imageUrl} alt={t.figureAlt} loading="lazy" />
                )}
                <p className="question">{entry.question}</p>
                {entry.badge && <ProvenanceBadges badge={entry.badge} />}
                <p className="review-flag">
                  {entry.status === "wrong" ? t.statusWrong : t.statusSkipped}
                </p>
                <ul className="review-options">
                  {entry.options.map((option, optionIndex) => (
                    <li key={optionIndex} className={optionIndex === entry.correctIndex ? "is-correct" : ""}>
                      {entry.optionsAreImages ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="option-image" src={option} alt={t.optionImageAlt} loading="lazy" />
                      ) : (
                        option
                      )}
                      {optionIndex === entry.correctIndex && <em> · {t.correctAnswer}</em>}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
