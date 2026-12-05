"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { submitAttempt, type SubmitResult } from "@/lib/study/actions";
import type { QuizData } from "@/lib/study/data";
import { useCopy } from "../site-shell";
import "../study.css";

type Phase = "taking" | "submitting" | "done";

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function QuizRunner({ quiz }: { quiz: QuizData }) {
  const { language, t } = useCopy();
  const format = useMemo(
    () => new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en"),
    [language],
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.questions.map(() => null));
  const [phase, setPhase] = useState<Phase>("taking");
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (phase === "done") return;
    const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const current = quiz.questions[index];
  const isLast = index === quiz.questions.length - 1;

  function choose(option: number) {
    setAnswers((previous) => previous.map((value, i) => (i === index ? option : value)));
  }

  function advance() {
    if (!isLast) setIndex(index + 1);
  }

  async function finish() {
    setPhase("submitting");
    setFailed(false);
    const response = await submitAttempt({
      mode: quiz.mode,
      topicId: quiz.topicId,
      libraryGroup: quiz.libraryGroup,
      paperId: quiz.paperId,
      durationSeconds: elapsed,
      answers: quiz.questions.map((question, i) => ({
        questionId: question.id,
        selected: answers[i],
      })),
    });
    if ("error" in response) {
      setFailed(true);
      setPhase("taking");
      return;
    }
    setResult(response);
    setPhase("done");
    window.scrollTo({ top: 0 });
  }

  if (phase === "done" && result) {
    const percent = result.total ? Math.round((result.correct / result.total) * 100) : 0;
    return (
      <div>
        <section className="sample-card quiz-result">
          <div className="sample-body">
            <h2>{t.scoreTitle}</h2>
            <p className="quiz-score">
              {format.format(result.correct)} / {format.format(result.total)} · {format.format(percent)}%
            </p>
            <p>{result.saved ? t.savedNote : t.guestNote}</p>
            <p>
              <Link className="text-link" href="/practice">
                {t.backToPractice} <span aria-hidden="true">↓</span>
              </Link>
            </p>
          </div>
        </section>
        <section className="quiz-review">
          <h2>{t.reviewHeading}</h2>
          {result.review.map((item, i) => (
            <article key={item.questionId} className="review-item">
              <p className="question">
                {format.format(i + 1)}. {item.question}
              </p>
              <ul className="review-options">
                {item.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === item.correctIndex;
                  const isMine = optionIndex === item.selected;
                  return (
                    <li
                      key={optionIndex}
                      className={`${isCorrect ? "is-correct" : ""} ${isMine && !isCorrect ? "is-mine-wrong" : ""}`}
                    >
                      {option}
                      {isCorrect && <em> · {t.correctAnswer}</em>}
                      {isMine && !isCorrect && <em> · {t.yourAnswer}</em>}
                    </li>
                  );
                })}
              </ul>
              {item.selected === null && <p className="review-flag">{t.skippedLabel}</p>}
              {item.explanation && (
                <p className="review-explanation">
                  <strong>{t.explanationLabel}:</strong> {item.explanation}
                </p>
              )}
            </article>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div>
      <div className="quiz-meta">
        <span>
          {t.questionWord} {format.format(index + 1)} {t.ofWord} {format.format(quiz.questions.length)}
        </span>
        <span className="quiz-clock" aria-label="time">
          {formatClock(elapsed)}
        </span>
      </div>
      <div className="quiz-progress" aria-hidden="true">
        <i style={{ width: `${((index + 1) / quiz.questions.length) * 100}%` }} />
      </div>
      <section className="sample-card">
        <div className="sample-body">
          <p className="question">{current.question}</p>
          <fieldset className="answer-options stack">
            <legend>{t.choose}</legend>
            {current.options.map((option, optionIndex) => (
              <label key={optionIndex}>
                <input
                  type="radio"
                  name={`question-${current.id}`}
                  checked={answers[index] === optionIndex}
                  onChange={() => choose(optionIndex)}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {failed && (
            <p className="notice" role="alert">
              {t.submitError}
            </p>
          )}
          <div className="quiz-actions">
            <button type="button" className="button outline" onClick={advance} disabled={isLast || phase === "submitting"}>
              {t.skip}
            </button>
            {isLast ? (
              <button type="button" className="button primary" onClick={finish} disabled={phase === "submitting"}>
                {phase === "submitting" ? t.pending : t.finish}
              </button>
            ) : (
              <button type="button" className="button primary" onClick={advance} disabled={phase === "submitting"}>
                {t.next}
              </button>
            )}
          </div>
          {!isLast && (
            <button type="button" className="text-link quiz-finish-early" onClick={finish} disabled={phase === "submitting"}>
              {t.finish} →
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
