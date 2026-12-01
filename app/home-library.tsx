"use client";

import Link from "next/link";
import { useState } from "react";
import { foundationQuizzes, quizzes } from "@/lib/quiz/catalog";
import { notes } from "@/content/revision-notes";
import { useCopy } from "./site-shell";

export default function HomeLibrary() {
  const { language, home } = useCopy();
  const [reading, setReading] = useState(false);
  const number = new Intl.NumberFormat(language);

  return <section className="library-section" id="library" aria-labelledby="library-heading">
    <div className="library-header">
      <h2 id="library-heading">{home.library}</h2>
      <div className="library-switch" role="group" aria-label={home.format}>
        <button type="button" aria-pressed={!reading} onClick={() => setReading(false)}>{home.sets}</button>
        <button type="button" aria-pressed={reading} onClick={() => setReading(true)}>{home.notes}</button>
      </div>
    </div>
    {[
      { title: home.foundation, items: foundationQuizzes },
      { title: home.applied, items: quizzes.slice(foundationQuizzes.length) },
    ].map(group => <section className="library-group" key={group.title}>
      <h3 className="group-heading">{group.title}<span>{number.format(group.items.length)}</span></h3>
      <div className="library-grid">
      {group.items.map(quiz => <Link key={quiz.key} className="library-card" data-topic={quiz.key}
        href={reading ? "/notes/" + quiz.key : "/practice/" + quiz.key}>
        <div className="library-card-top">
          <span className="topic-mark" aria-hidden="true">{{
            "percentages-v1": "%", "profit-loss-v1": "±", "simple-interest-v1": "×",
            "market-bills-v1": "৳",
            "time-distance-v1": "↔",
            "ratio-mixtures-v1": ":",
            "stock-counts-v1": "∑",
            "applied-percent-v1": "%",
            "work-rates-v1": "÷",
          }[quiz.key]}</span>
          <span>{reading ? home.workedExample : number.format(quiz.questions.length) + " " + home.questions}</span>
        </div>
        <h4>{quiz.title[language]}</h4>
        <p>{notes[quiz.key][language].summary}</p>
        <span className="card-action">{reading ? home.read : home.startSet}</span>
      </Link>)}
      </div>
    </section>)}
  </section>;
}
