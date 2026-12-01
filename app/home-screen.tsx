"use client";

import Link from "next/link";
import { useState } from "react";
import { BookMark, useCopy } from "./site-shell";
import DiscountExplorer from "./discount-explorer";
import HomeLibrary from "./home-library";
import "./study.css";
import "./library.css";

export default function HomeScreen() {
  const { language, home, t } = useCopy();
  const [choice, setChoice] = useState<number>();
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");

  return (
    <main className="frame home-main">
      <section className="hero">
        <div className="hero-copy">
          <h1>{home.title}<span className="title-dot" aria-hidden="true">{language === "bn" ? "।" : "."}</span></h1>
          <p>{home.intro}</p>
          <div className="hero-actions">
            <Link className="button primary" href="/practice">{t.guestQuiz}</Link>
            <a className="text-link" href="#library">{home.library}<span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <a className="book-scene" href="#sample" aria-label={t.trySample}>
          <span className="drafting-ring" aria-hidden="true" />
          <div className="cover-sheet" />
          <div className="workbook"><div className="book-spine" />
            <div className="book-face"><span className="cover-brand"><BookMark />{home.brand}</span>
              <b>{t.math}</b><span className="cover-subtitle">{t.studyBook}</span>
              <span className="cover-geometry"><i /><i /><i /></span>
            </div>
          </div>
          <div className="pencil" />
          <span className="sample-tab">{t.trySample}</span>
        </a>
      </section>
      <HomeLibrary />
      <section className="mock-invite">
        <div><h2>{home.mock}</h2><p>{home.mockIntro}</p></div>
        <Link className="button primary" href="/mock-test">{home.startMock}</Link>
      </section>
      <section className="sample-card" id="sample" aria-labelledby="sample-heading" tabIndex={-1}>
        <div className="sample-heading">
          <div className="subject-sign" aria-hidden="true">%</div>
          <div><h2 id="sample-heading">{home.topic}</h2><p>{t.discount}</p></div>
        </div>
        <div className="sample-body">
          <p className="question">{home.question}</p>
          <fieldset className="answer-options">
            <legend>{t.choose}</legend>
            {[320, 340, 360, 385].map((value) => (
              <label key={value}><input type="radio" name="sample-answer" checked={choice === value}
                onChange={() => setChoice(value)} /><span>{format.format(value)} {language === "bn" ? "টাকা" : "taka"}</span></label>
            ))}
          </fieldset>
          <details className="solution"><summary>{home.reveal}<span aria-hidden="true">＋</span></summary>
            <div aria-live="polite">{choice !== undefined && <strong>{choice === 340 ? t.correct : t.incorrect} </strong>}{home.answer}</div>
            <DiscountExplorer />
          </details>
        </div>
      </section>
      <div className="home-reference">
        <section id="resources"><h2>{home.resources}</h2>
          <a href="https://bpsc.gov.bd/">{home.commission}<span aria-hidden="true">↗</span></a>
          <a href="https://p2a.academy/ebooks">{home.ebooks}<span aria-hidden="true">↗</span></a>
        </section>
        <section><h2>{home.faq}</h2>
          {home.help.map(([question, answer]) => <details key={question}>
            <summary>{question}</summary><p>{answer}</p>
          </details>)}
        </section>
      </div>
    </main>
  );
}
