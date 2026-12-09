"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { submitAttempt, type SubmitResult } from "@/lib/study/actions";
import type { QuizData } from "@/lib/study/data";
import {
  pageCount,
  pageOf,
  pageRange,
  questionStatus,
  statusCounts,
  type StatusCounts,
} from "@/lib/study/quiz-core";
import { useCopy } from "../site-shell";
import ProvenanceBadges from "./provenance-badges";
import "../study.css";

type Phase = "taking" | "submitting" | "done";
type Screen = "quiz" | "review";

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

type Copy = ReturnType<typeof useCopy>["t"];

// The numbered question map shared by the mid-quiz overlay and the review
// screen. Each cell shows its three-state status (answered / seen / unseen)
// plus a ⚑ marker when flagged; tapping a cell jumps to that question.
function QuestionGrid({
  total,
  answers,
  seenPages,
  flags,
  format,
  onPick,
}: {
  total: number;
  answers: readonly (number | null)[];
  seenPages: ReadonlySet<number>;
  flags: ReadonlySet<number>;
  format: Intl.NumberFormat;
  onPick: (index: number) => void;
}) {
  return (
    <div className="quiz-nav-grid">
      {Array.from({ length: total }, (_, i) => {
        const status = questionStatus(i, answers, seenPages);
        return (
          <button
            key={i}
            type="button"
            className={`quiz-nav-cell is-${status}${flags.has(i) ? " is-flagged" : ""}`}
            aria-label={format.format(i + 1)}
            onClick={() => onPick(i)}
          >
            {format.format(i + 1)}
            {flags.has(i) && (
              <span className="quiz-nav-cell-flag" aria-hidden="true">
                ⚑
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function StatusLegend({ counts, format, t }: { counts: StatusCounts; format: Intl.NumberFormat; t: Copy }) {
  return (
    <ul className="quiz-legend">
      <li>
        <i className="quiz-dot is-answered" aria-hidden="true" />
        {t.stateAnswered} ({format.format(counts.answered)})
      </li>
      <li>
        <i className="quiz-dot is-seen" aria-hidden="true" />
        {t.stateSeen} ({format.format(counts.seen)})
      </li>
      <li>
        <i className="quiz-dot is-unseen" aria-hidden="true" />
        {t.stateUnseen} ({format.format(counts.unseen)})
      </li>
      <li>
        <span className="quiz-legend-flag" aria-hidden="true">
          ⚑
        </span>
        {t.flaggedWord} ({format.format(counts.flagged)})
      </li>
    </ul>
  );
}

export default function QuizRunner({ quiz }: { quiz: QuizData }) {
  const { language, t } = useCopy();
  const format = useMemo(
    () => new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en"),
    [language],
  );
  const total = quiz.questions.length;
  const pages = pageCount(total);

  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.questions.map(() => null));
  const [page, setPage] = useState(0);
  const [seenPages, setSeenPages] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [flags, setFlags] = useState<ReadonlySet<number>>(() => new Set());
  const [screen, setScreen] = useState<Screen>("quiz");
  const [mapOpen, setMapOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("taking");
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [failed, setFailed] = useState(false);
  const focusRef = useRef<number | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (phase === "done") return;
    const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // After a page or screen change, either focus the question a map jump
  // targeted or return to the top of the runner. (Map open/close is not a
  // dependency: closing the map without picking must not move the page.)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (screen === "review") {
      window.scrollTo({ top: 0 });
      return;
    }
    const target = focusRef.current;
    focusRef.current = null;
    if (target !== null) {
      document
        .getElementById(`quiz-question-${target}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [page, screen]);

  // The map is a modal overlay: Escape closes it.
  useEffect(() => {
    if (!mapOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMapOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mapOpen]);

  const counts = statusCounts(total, answers, seenPages, flags);
  const remaining = counts.seen + counts.unseen;
  const [start, end] = pageRange(page, total);
  const isLastPage = page >= pages - 1;

  function goToPage(next: number) {
    const clamped = Math.min(Math.max(next, 0), Math.max(pages - 1, 0));
    setPage(clamped);
    setSeenPages((previous) =>
      previous.has(clamped) ? previous : new Set(previous).add(clamped),
    );
  }

  function jumpTo(index: number) {
    const targetPage = pageOf(index);
    focusRef.current = index;
    setMapOpen(false);
    setScreen("quiz");
    goToPage(targetPage);
    if (targetPage === page) {
      // Neither page nor screen may change (jump within the current page),
      // so the scroll effect might not fire — scroll directly instead.
      requestAnimationFrame(() => {
        document
          .getElementById(`quiz-question-${index}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (focusRef.current === index) focusRef.current = null;
      });
    }
  }

  function choose(index: number, option: number) {
    setAnswers((previous) => previous.map((value, i) => (i === index ? option : value)));
  }

  function toggleFlag(index: number) {
    setFlags((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function finish() {
    setPhase("submitting");
    setFailed(false);
    const response = await submitAttempt({
      mode: quiz.mode,
      topicId: quiz.topicId,
      libraryGroup: quiz.libraryGroup,
      paperId: quiz.paperId,
      subject: quiz.subject,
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
              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="question-figure" src={item.imageUrl} alt={t.figureAlt} loading="lazy" />
              )}
              <p className="question">
                {format.format(i + 1)}. {item.question}
              </p>
              {item.badge && <ProvenanceBadges badge={item.badge} />}
              <ul className="review-options">
                {item.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === item.correctIndex;
                  const isMine = optionIndex === item.selected;
                  return (
                    <li
                      key={optionIndex}
                      className={`${isCorrect ? "is-correct" : ""} ${isMine && !isCorrect ? "is-mine-wrong" : ""}`}
                    >
                      {item.optionsAreImages ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="option-image" src={option} alt={t.optionImageAlt} loading="lazy" />
                      ) : (
                        option
                      )}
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

  const mapOverlay = mapOpen ? (
    <div className="quiz-map" role="dialog" aria-modal="true" aria-label={t.mapTitle}>
      <div className="quiz-map-panel">
        <div className="quiz-topbar">
          <span className="quiz-topbar-title">{t.mapTitle}</span>
          <span className="quiz-topbar-meta">
            {t.answeredShort}{" "}
            <b>
              {format.format(counts.answered)}/{format.format(total)}
            </b>
          </span>
          <button type="button" className="quiz-map-toggle" onClick={() => setMapOpen(false)}>
            {t.closeMap}
          </button>
        </div>
        <QuestionGrid
          total={total}
          answers={answers}
          seenPages={seenPages}
          flags={flags}
          format={format}
          onPick={jumpTo}
        />
        <StatusLegend counts={counts} format={format} t={t} />
        <p className="quiz-map-hint">{t.jumpHint}</p>
        <div className="quiz-pagenav">
          <button type="button" className="button outline" onClick={() => setMapOpen(false)}>
            <span aria-hidden="true">←</span> {t.backToQuestions}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (screen === "review") {
    return (
      <div>
        <div className="quiz-topbar">
          <span className="quiz-topbar-title">{t.reviewTitle}</span>
          <span className="quiz-topbar-meta">
            {t.questionsWord} {format.format(total)}
          </span>
          <span className="quiz-clock quiz-clock-dark" aria-label="time">
            {formatClock(elapsed)}
          </span>
          <button type="button" className="quiz-map-toggle" onClick={() => setMapOpen(true)}>
            <span aria-hidden="true">▦</span> {t.allQuestions}
          </button>
        </div>
        <section className="quiz-check-summary">
          {remaining > 0 ? (
            <p className="quiz-check-headline">
              <strong>
                {format.format(remaining)}
                {t.unansweredLabel}
              </strong>{" "}
              — {t.jumpHint}
            </p>
          ) : (
            <p className="quiz-check-headline is-complete">{t.allAnswered}</p>
          )}
        </section>
        <QuestionGrid
          total={total}
          answers={answers}
          seenPages={seenPages}
          flags={flags}
          format={format}
          onPick={jumpTo}
        />
        <StatusLegend counts={counts} format={format} t={t} />
        {failed && (
          <p className="notice" role="alert">
            {t.submitError}
          </p>
        )}
        <div className="quiz-pagenav">
          <button
            type="button"
            className="button outline"
            onClick={() => setScreen("quiz")}
            disabled={phase === "submitting"}
          >
            <span aria-hidden="true">←</span> {t.backToQuestions}
          </button>
          <button
            type="button"
            className="button primary"
            onClick={finish}
            disabled={phase === "submitting"}
          >
            {phase === "submitting" ? t.pending : `${t.submitQuiz} ✓`}
          </button>
        </div>
        {mapOverlay}
      </div>
    );
  }

  return (
    <div>
      <div className="quiz-topbar" ref={topRef}>
        <span className="quiz-topbar-title">{quiz.title}</span>
        <span className="quiz-topbar-meta">
          {t.pageWord}{" "}
          <b>
            {format.format(page + 1)}/{format.format(pages)}
          </b>{" "}
          · {t.answeredShort}{" "}
          <b>
            {format.format(counts.answered)}/{format.format(total)}
          </b>
        </span>
        <span className="quiz-clock quiz-clock-dark" aria-label="time">
          {formatClock(elapsed)}
        </span>
        <button type="button" className="quiz-map-toggle" onClick={() => setMapOpen(true)}>
          <span aria-hidden="true">▦</span> {t.allQuestions}
        </button>
      </div>
      <div className="quiz-progress" aria-hidden="true">
        <i style={{ width: `${total ? (counts.answered / total) * 100 : 0}%` }} />
      </div>

      {quiz.questions.slice(start, end).map((question, offset) => {
        const i = start + offset;
        return (
          <section
            key={question.id}
            id={`quiz-question-${i}`}
            className={`sample-card quiz-card${flags.has(i) ? " is-flagged" : ""}`}
          >
            <div className="sample-body">
              {question.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="question-figure" src={question.imageUrl} alt={t.figureAlt} loading="lazy" />
              )}
              <div className="quiz-card-head">
                <p className="question">
                  <span className="quiz-qnum">{format.format(i + 1)}.</span> {question.question}
                </p>
                <button
                  type="button"
                  className={`quiz-flag-toggle${flags.has(i) ? " is-on" : ""}`}
                  aria-pressed={flags.has(i)}
                  onClick={() => toggleFlag(i)}
                >
                  <span aria-hidden="true">⚑</span> {t.markReview}
                </button>
              </div>
              {question.badge && <ProvenanceBadges badge={question.badge} />}
              <fieldset className="answer-options stack">
                <legend>{t.choose}</legend>
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex}>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      checked={answers[i] === optionIndex}
                      onChange={() => choose(i, optionIndex)}
                    />
                    {question.optionsAreImages ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="option-image" src={option} alt={t.optionImageAlt} loading="lazy" />
                    ) : (
                      <span>{option}</span>
                    )}
                  </label>
                ))}
              </fieldset>
            </div>
          </section>
        );
      })}

      <div className="quiz-pagenav">
        <button
          type="button"
          className="button outline"
          onClick={() => goToPage(page - 1)}
          disabled={page === 0 || phase === "submitting"}
        >
          <span aria-hidden="true">←</span> {t.prevPage}
        </button>
        {isLastPage ? (
          <button
            type="button"
            className="button primary"
            onClick={() => setScreen("review")}
            disabled={phase === "submitting"}
          >
            {t.toReview} <span aria-hidden="true">→</span>
          </button>
        ) : (
          <button
            type="button"
            className="button primary"
            onClick={() => goToPage(page + 1)}
            disabled={phase === "submitting"}
          >
            {t.nextPage} <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
      {mapOverlay}
    </div>
  );
}
