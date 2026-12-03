"use client";

import Link from "next/link";
import { useState } from "react";
import { BookMark, useCopy } from "./site-shell";
import DiscountExplorer from "./discount-explorer";
import "./study.css";

export default function HomeScreen({ children }: { children?: React.ReactNode }) {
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
            <Link className="button primary" href="/register">{t.register}<span aria-hidden="true">↗</span></Link>
            <a className="text-link" href="#sample">{t.trySample}<span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <a className="book-scene" href="#sample" aria-label={t.trySample}>
          <div className="cover-sheet" />
          <div className="workbook"><div className="book-spine" />
            <div className="book-face"><span className="cover-brand"><BookMark />{home.brand}</span>
              <b>{t.math}</b><span className="cover-subtitle">{t.studyBook}</span>
              <span className="cover-geometry"><i /><i /><i /></span>
            </div>
          </div>
          <div className="pencil" />
          <span className="open-book-arrow" aria-hidden="true">↓</span>
        </a>
      </section>
      {children}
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
    </main>
  );
}
