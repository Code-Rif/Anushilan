"use client";

import Link from "next/link";
import type { PaperExamType, PaperSummary } from "@/lib/study/papers";
import { IconClock, IconTarget } from "../icons";
import Reveal from "../reveal";
import { useCopy } from "../site-shell";
import { papersText } from "../papers-text";
import "../study.css";

const GROUPS: { type: PaperExamType; label: "groupBcs" | "groupBank" | "groupGovt" }[] = [
  { type: "bcs", label: "groupBcs" },
  { type: "bank", label: "groupBank" },
  { type: "govt", label: "groupGovt" },
];

export default function PapersScreen({ papers }: { papers: PaperSummary[] }) {
  const { language } = useCopy();
  const c = papersText[language];
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");

  return (
    <main className="frame courses-main papers-main">
      <h1>{c.archiveTitle}</h1>
      <p className="practice-intro">{c.archiveIntro}</p>

      {papers.length === 0 ? (
        <section className="paper-empty">
          <h2>{c.emptyTitle}</h2>
          <p>{c.emptyText}</p>
        </section>
      ) : (
        GROUPS.map(({ type, label }) => {
          const group = papers.filter((paper) => paper.examType === type);
          if (group.length === 0) return null;
          return (
            <section key={type} className="paper-group" aria-label={c[label]}>
              <h2>{c[label]}</h2>
              <div className="course-grid">
                {group.map((paper, i) => {
                  const none = paper.approvedCount === 0;
                  // Final once nothing is pending review — the approved
                  // set is then the whole paper, however many were
                  // rejected as defective on the way.
                  const ready = !none && paper.pendingCount === 0;
                  return (
                    <Reveal key={paper.slug} delay={i * 70}>
                      <article className="course-card paper-card">
                        <div className="paper-card-top">
                          <span className="course-cat light">{c[label]}</span>
                          <span
                            className={`chip-status ${ready ? "approved" : none ? "draft" : "pending"}`}
                          >
                            {ready ? c.readyBadge : none ? c.pendingBadge : c.partialBadge}
                          </span>
                        </div>
                        <div className="course-body">
                          <h3>{paper.title}</h3>
                          <ul className="course-contents">
                            <li>
                              {ready ? (
                                <>
                                  {format.format(paper.approvedCount)}
                                  {c.questionsWord}
                                </>
                              ) : (
                                <>
                                  {c.ofTotalPrefix}
                                  {format.format(paper.questionCount)}
                                  {c.questionsWord} · {format.format(paper.approvedCount)}
                                  {c.approvedSuffix}
                                </>
                              )}
                            </li>
                            <li>
                              {format.format(paper.durationMinutes)} {c.minutesWord}
                            </li>
                          </ul>
                          <div className="course-foot">
                            <Link className="button primary" href={`/papers/${paper.slug}`}>
                              {c.viewPaper}
                            </Link>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          );
        })
      )}

      <section className="services">
        <Reveal>
          <h2>{c.howTitle}</h2>
        </Reveal>
        <div className="svc-grid">
          {c.howItems.map((item, i) => (
            <Reveal key={item} delay={i * 60}>
              <div className="svc">
                <span className="svc-ic">{i % 2 === 0 ? <IconTarget /> : <IconClock />}</span>
                <small>{item}</small>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
