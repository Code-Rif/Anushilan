"use client";

import Link from "next/link";
import type { PaperDetail as PaperDetailData } from "@/lib/study/papers";
import { IconClock, IconNotebook, IconTarget } from "../../icons";
import Reveal from "../../reveal";
import { useCopy } from "../../site-shell";
import { papersText } from "../../papers-text";
import "../../study.css";

export default function PaperDetail({
  paper,
  signedIn,
}: {
  paper: PaperDetailData;
  signedIn: boolean;
}) {
  const { language } = useCopy();
  const c = papersText[language];
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const groupLabel =
    paper.examType === "bcs" ? c.groupBcs : paper.examType === "bank" ? c.groupBank : c.groupGovt;
  const ready = paper.approvedCount > 0;
  // Partial only while review is still running. With nothing pending,
  // the approved set is the paper's final form and is presented as its
  // question count.
  const partial = ready && paper.pendingCount > 0;
  const displayCount = partial || !ready ? paper.questionCount : paper.approvedCount;
  const attempted = paper.attemptedIds?.length ?? 0;
  const percent =
    signedIn && paper.approvedCount > 0 ? Math.round((attempted / paper.approvedCount) * 100) : 0;

  return (
    <main className="frame courses-main papers-main">
      <Link className="text-link" href="/papers">
        {c.backToArchive}
      </Link>

      <section className="detail-hero paper-hero">
        <div className="detail-copy">
          <span className="course-cat light">{groupLabel}</span>
          <h1>{paper.title}</h1>
          <div className="detail-meta">
            <span>
              <IconTarget /> {format.format(displayCount)}
              {c.questionsWord}
            </span>
            <span>
              <IconClock /> {format.format(paper.durationMinutes)} {c.minutesWord}
            </span>
          </div>
          <h2 className="learn-title">{c.howTitle}</h2>
          <ul className="learn-list">
            {c.howItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="detail-actions">
            {ready ? (
              <Link className="button cta-primary" href={`/quiz/paper/${paper.id}`}>
                {c.startPaper}
              </Link>
            ) : (
              <span className="chip-status pending">{c.pendingBadge}</span>
            )}
          </div>
          {!ready && <p className="paper-note">{c.noApprovedYet}</p>}
          {partial && <p className="paper-note">{c.partialNote}</p>}
          {signedIn && ready && (
            <div className="course-prog light">
              <div className="course-bar">
                <i style={{ width: `${percent}%` }} />
              </div>
              <small>
                {c.progressLabel} · {format.format(percent)}% ({format.format(attempted)}/
                {format.format(paper.approvedCount)})
              </small>
            </div>
          )}
        </div>
        <div className="paper-facts" aria-label={paper.title}>
          <dl>
            <div>
              <dt>{c.totalLabel}</dt>
              <dd>
                {format.format(displayCount)}
                {c.questionsWord}
              </dd>
            </div>
            {partial && (
              <div>
                <dt>{c.approvedLabel}</dt>
                <dd>
                  {format.format(paper.approvedCount)}
                  {c.questionsWord}
                </dd>
              </div>
            )}
            <div>
              <dt>{c.durationLabel}</dt>
              <dd>
                {format.format(paper.durationMinutes)} {c.minutesWord}
              </dd>
            </div>
            {signedIn && (
              <div>
                <dt>{c.attemptedLabel}</dt>
                <dd>
                  {format.format(attempted)}
                  {c.questionsWord}
                </dd>
              </div>
            )}
          </dl>
          <p className="paper-facts-note">
            <IconNotebook /> {c.howItems[2]}
          </p>
        </div>
      </section>

      <Reveal>
        <p className="practice-intro paper-foot-note">{c.archiveIntro}</p>
      </Reveal>
    </main>
  );
}
