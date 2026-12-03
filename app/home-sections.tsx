"use client";

import Link from "next/link";
import { lessons } from "@/lib/study/lessons";
import { lessonVideos } from "@/lib/study/videos";
import { useCopy } from "./site-shell";

export type HomeCounts = {
  totalQuestions: number;
  topicCount: number;
  bcsTopicCount: number;
  bcsQuestions: number;
  libraryQuestions: number;
};

// Stats strip + course-path cards for the homepage. All counts arrive from
// the server (computed from the live database), so the numbers shown are
// always the real ones. Copy comes from home-text like the rest of the page.
export default function HomeSections({
  totalQuestions,
  topicCount,
  bcsTopicCount,
  bcsQuestions,
  libraryQuestions,
}: HomeCounts) {
  const { language, home } = useCopy();
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const stats: Array<[number, string]> = [
    [totalQuestions, home.statQuestions],
    [topicCount, home.statTopics],
    [lessons.length, home.statLessons],
    [lessonVideos.length, home.statVideos],
  ];

  return (
    <>
      <section className="home-stats" aria-label={home.coursesTitle}>
        {stats.map(([value, label]) => (
          <div key={label} className="home-stat">
            <b>{format.format(value)}</b>
            <span>{label}</span>
          </div>
        ))}
      </section>
      <section className="paths" aria-labelledby="paths-heading">
        <h2 id="paths-heading">{home.coursesTitle}</h2>
        <p className="paths-intro">{home.coursesIntro}</p>
        <div className="paths-grid">
          <Link className="path-card" href="/practice">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="path-banner"
              src="/images/bcs-course.webp"
              alt=""
              width={880}
              height={495}
              loading="lazy"
            />
            <div className="path-body">
              <span className="path-cat">{home.bcsCat}</span>
              <h3>{home.bcsTitle}</h3>
              <p>{home.bcsDesc}</p>
              <div className="path-foot">
                <span>
                  {format.format(bcsTopicCount)}
                  {home.topicsWord}
                </span>
                <span>
                  {format.format(bcsQuestions)}
                  {home.questionsWord}
                </span>
              </div>
            </div>
          </Link>
          <Link className="path-card" href="/lessons">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="path-banner"
              src="/images/bank-course.webp"
              alt=""
              width={880}
              height={495}
              loading="lazy"
            />
            <div className="path-body">
              <span className="path-cat">{home.bankCat}</span>
              <h3>{home.bankTitle}</h3>
              <p>{home.bankDesc}</p>
              <div className="path-foot">
                <span>
                  {format.format(lessons.length)}
                  {home.lessonsWord}
                </span>
                <span>
                  {format.format(libraryQuestions)}
                  {home.libraryWord}
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}
