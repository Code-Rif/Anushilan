"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { quizzes, readQuizAnswers, scoreAttempt } from "@/lib/quiz/catalog";
import { useCopy } from "../site-shell";
import "../dashboard/practice.css";

type Issue = "invalidQuiz" | "saveError" | null;
type Topic = (typeof quizzes)[number];
type PracticeQuestion = Topic["questions"][number] & { topicKey?: Topic["key"] };
type GuestSet = { key: string; title: { bn: string; en: string }; questions: readonly PracticeQuestion[] };
type Props = { quiz: GuestSet; guest: true; mixed?: boolean } | {
  quiz: Topic;
  guest?: false;
  saveAction: (previous: Issue, form: FormData) => Promise<Issue>;
  result?: number[];
};

export default function PracticeSheet(props: Props) {
  const { language, t, home } = useCopy();
  const intro = props.guest && props.mixed ? home.mockIntro : t.quizIntro;
  const { questions, title, key } = props.quiz;
  const [choices, setChoices] = useState<number[]>([]);
  const [guestResult, setGuestResult] = useState<number[]>();
  const [mistakesOnly, setMistakesOnly] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const result = props.guest ? guestResult : props.result;
  function gradeGuest(_previous: Issue, form: FormData): Issue {
    const answers = readQuizAnswers(questions, form);
    if (!answers) return "invalidQuiz";
    setGuestResult(answers);
    headingRef.current?.focus();
    return null;
  }
  function retryGuest() {
    setChoices([]);
    setGuestResult(undefined);
    setMistakesOnly(false);
    headingRef.current?.focus();
  }
  const [issue, action, pending] = useActionState(props.guest ? gradeGuest : props.saveAction, null);
  const number = new Intl.NumberFormat(language);
  const total = number.format(questions.length);
  const heading = result ? t.review : title[language];
  const score = result ? scoreAttempt(questions, result) : 0;
  const mistakes = questions.length - score;

  return <main className="frame practice-main">
    <Link href={props.guest ? "/" : "/dashboard"} className="practice-back">{props.guest ? t.home : t.dashboard}</Link>
    <header className="practice-header">
      <div><h1 ref={headingRef} tabIndex={-1}>{heading}</h1><p>{result ? title[language] : intro}</p>
        {props.guest && <p>{t.guestNote}</p>}</div>
      {result && <div className="practice-score"><span>{t.score}</span>
        <strong>{number.format(score)} / {total}</strong></div>}
    </header>
    <form action={action} className="practice-sheet">
      {result && mistakes > 0 && <div className="review-filters" role="group" aria-label={t.review}>
        <button type="button" aria-pressed={!mistakesOnly} onClick={() => setMistakesOnly(false)}>
          {t.allAnswers} ({total})
        </button>
        <button type="button" aria-pressed={mistakesOnly} onClick={() => setMistakesOnly(true)}>
          {t.mistakes} ({number.format(mistakes)})
        </button>
      </div>}
      {questions.map((q: PracticeQuestion, index) => {
        const missed = result && result[index] !== q.correct;
        if (result && mistakesOnly && !missed) return null;
        const option = (choice: number) => number.format(q.options[choice]) +
          (q.unit === "number" ? "" : q.unit === "%" ? "%" : language === "bn" ? " টাকা" : " taka");
        const label = t.question + " " + number.format(index + 1);
        return <section key={index} className="practice-question" aria-labelledby={"heading-" + index}>
          <span className="question-number">{label}</span>
          <h2 id={"heading-" + index}>{q.prompt[language]}</h2>
          {result ? <div className="answer-review">
            <p>{t.yourAnswer} · <strong>{option(result[index])}</strong></p>
            <p>{t.rightAnswer} · <strong>{option(q.correct)}</strong></p>
            <p>{q.explanation[language]}</p>
            {missed && <Link className="text-link" href={"/notes/" + (q.topicKey ?? key)}>{t.reviewTopic} →</Link>}
          </div> : <fieldset className="answer-options" disabled={pending} aria-labelledby={"heading-" + index}>
            {q.options.map((_, choice) => <label key={choice}>
              <input type="radio" name={"q" + index} value={choice} required checked={choices[index] === choice}
                onChange={() => setChoices(previous => {
                  const next = [...previous];
                  next[index] = choice;
                  return next;
                })} />
              {option(choice)}
            </label>)}
          </fieldset>}
        </section>;
      })}
      <footer className="practice-footer">
        {"source" in props.quiz && <p className="practice-source">
          {language === "bn" ? "প্রশ্নের উৎস" : "Questions adapted from"}{" "}
          <a href="https://github.com/openai/grade-school-math">GSM8K</a> · <a href="/licenses/gsm8k.txt">MIT</a>
        </p>}
        {issue && <p className="notice" role="alert">{t[issue]}</p>}
        {result && props.guest ? <div className="hero-actions">
          <button type="button" className="button primary" onClick={retryGuest}>{t.retryQuiz}</button>
          <Link href="/register" className="text-link">{t.registerForHistory}</Link>
        </div> : result ? <Link href={"/dashboard/practice?topic=" + key} prefetch={false} className="button primary">{t.retryQuiz}</Link> :
          <button className="button primary" disabled={pending}>{pending ? t.pending : t.submitQuiz}</button>}
      </footer>
    </form>
  </main>;
}
