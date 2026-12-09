"use client";

import Link from "next/link";
import { IconTarget } from "../icons";
import Reveal from "../reveal";
import { useCopy } from "../site-shell";
import { petrobanglaText } from "../petrobangla-text";
import "../study.css";

export default function PetrobanglaScreen({
  energyCount,
  papersCount,
  papersQuestions,
}: {
  energyCount: number;
  papersCount: number;
  papersQuestions: number;
}) {
  const { language } = useCopy();
  const c = petrobanglaText[language];
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const papersPoint = c.papersPoint
    .replace("{papers}", format.format(papersCount))
    .replace("{questions}", format.format(papersQuestions));

  return (
    <main className="frame courses-main petro-main">
      <h1>{c.pageTitle}</h1>
      <p className="practice-intro">{c.intro}</p>

      <section className="petro-block">
        <Reveal>
          <h2>{c.circularTitle}</h2>
        </Reveal>
        <div className="petro-facts-card">
          <dl>
            {c.circularFacts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <p className="petro-note-inline">{c.examExpectNote}</p>
        </div>
      </section>

      <section className="petro-block">
        <Reveal>
          <h2>{c.tracksTitle}</h2>
          <p className="practice-intro">{c.tracksIntro}</p>
        </Reveal>
        <div className="staff-table-wrap">
          <table className="staff-table petro-table">
            <thead>
              <tr>
                {c.trackHeads.map((head) => (
                  <th key={head}>{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.tracks.map((track) => (
                <tr key={track.name}>
                  <td>
                    <b>{track.name}</b>
                  </td>
                  <td>{track.taker}</td>
                  <td>{track.pattern}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="petro-block">
        <Reveal>
          <h2>{c.meritTitle}</h2>
        </Reveal>
        <ul className="learn-list petro-list">
          {c.meritItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="petro-source">{c.meritSource}</p>
      </section>

      <section className="petro-block">
        <Reveal>
          <h2>{c.weightsTitle}</h2>
        </Reveal>
        <div className="petro-cols">
          <div className="petro-mini">
            <h3>{c.weightsPolicyTitle}</h3>
            <ul className="learn-list petro-list">
              {c.weightsPolicy.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="petro-mini">
            <h3>{c.weightsRealTitle}</h3>
            <ul className="learn-list petro-list">
              {c.weightsReal.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="petro-note-inline">{c.weightsNote}</p>
      </section>

      <section className="petro-block">
        <Reveal>
          <h2>{c.negativeTitle}</h2>
        </Reveal>
        <p className="petro-caution">{c.negativeNote}</p>
      </section>

      <section className="petro-block">
        <Reveal>
          <h2>{c.writtenTitle}</h2>
        </Reveal>
        <p className="petro-caution">{c.writtenNote}</p>
      </section>

      <section className="petro-block">
        <Reveal>
          <h2>{c.prepTitle}</h2>
          <p className="practice-intro">{c.prepIntro}</p>
        </Reveal>
        <ul className="learn-list petro-list">
          {c.prepPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
          <li>{papersPoint}</li>
        </ul>
        <div className="petro-actions">
          <Link className="button primary" href="/courses/petrobangla-complete-2026">
            {c.courseCta}
          </Link>
          <Link className="button outline" href="/papers">
            {c.papersCta}
          </Link>
          <Link className="button outline" href="/quiz/topic/174">
            <IconTarget /> {c.energyCta} · {format.format(energyCount)}
            {c.questionsWord}
          </Link>
        </div>
      </section>
    </main>
  );
}
