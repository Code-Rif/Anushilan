"use client";

import Image from "next/image";
import Link from "next/link";
import type { CourseView } from "@/lib/study/course-data";
import { courseVideoCount } from "@/lib/study/courses";
import { lessons } from "@/lib/study/lessons";
import { IconBook, IconChart, IconNotebook, IconPlay, IconTarget } from "../../icons";
import Reveal from "../../reveal";
import { useCopy } from "../../site-shell";
import { coursesText } from "../../courses-text";
import EnrollButton from "./enroll-button";
import "../../study.css";

export default function CourseDetail({
  view,
  signedIn,
}: {
  view: CourseView;
  signedIn: boolean;
}) {
  const { language } = useCopy();
  const c = coursesText[language];
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const { course } = view;
  const videoCount = courseVideoCount(course);
  const percent = view.totalUnits > 0 ? Math.round((view.doneUnits / view.totalUnits) * 100) : 0;

  return (
    <main className="frame courses-main">
      <Link className="text-link" href="/courses">
        {c.backToCourses}
      </Link>

      <section className="detail-hero">
        <div className="detail-copy">
          <span className="course-cat light">{language === "bn" ? course.tagBn : course.tagEn}</span>
          <h1>{language === "bn" ? course.titleBn : course.titleEn}</h1>
          <p>{language === "bn" ? course.descBn : course.descEn}</p>
          <div className="detail-meta">
            {course.includeLessons && (
              <span>
                <IconBook /> {format.format(lessons.length)}
                {c.lessonsWord}
              </span>
            )}
            {videoCount > 0 && (
              <span>
                <IconPlay /> {format.format(videoCount)}
                {c.videosWord}
              </span>
            )}
            <span>
              <IconTarget /> {format.format(view.totalSets)}
              {c.setsWord} · {format.format(view.totalQuestions)}
              {c.questionsWord}
            </span>
          </div>
          <h2 className="learn-title">{c.learnTitle}</h2>
          <ul className="learn-list">
            {(language === "bn" ? course.learnBn : course.learnEn).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="detail-actions">
            {view.enrolled ? (
              <a className="button cta-primary" href="#syllabus">
                {c.continueCourse}
              </a>
            ) : signedIn ? (
              <EnrollButton slug={course.slug} />
            ) : (
              <Link className="button cta-primary" href="/login">
                {c.loginToEnroll}
              </Link>
            )}
            <span className="price">
              {c.priceFree}
              <small>{c.priceNote}</small>
            </span>
          </div>
          {signedIn && view.totalUnits > 0 && (
            <div className="course-prog light">
              <div className="course-bar">
                <i style={{ width: `${percent}%` }} />
              </div>
              <small>
                {c.progressLabel} · {format.format(percent)}% ({format.format(view.doneUnits)}/
                {format.format(view.totalUnits)})
              </small>
            </div>
          )}
        </div>
        <div className="detail-cover">
          <Image src={course.cover} alt="" width={800} height={640} priority />
        </div>
      </section>

      <div className="course-cols">
        <section id="syllabus" className="syllabus">
          <Reveal>
            <h2>{c.syllabusTitle}</h2>
          </Reveal>
          {view.lectures.map((lecture) => (
            <div key={lecture.n} className="mod-wrap">
            {lecture.section && (
              <h3 className="syllabus-section">
                {language === "bn" ? lecture.section.bn : lecture.section.en}
              </h3>
            )}
            <details className="mod" open={lecture.n === 1}>
              <summary>
                <span className="chev" aria-hidden="true">
                  ›
                </span>
                {c.lectureWord} {format.format(lecture.n)} ·{" "}
                {language === "bn" ? lecture.titleBn : lecture.titleEn}
                <span className="cnt">
                  {lecture.sets.length > 0
                    ? `${format.format(lecture.sets.length)}${c.setsWord}`
                    : c.lessonOnly}
                </span>
              </summary>
              {lecture.sets.map((set, i) => (
                <div key={set.key} className="lesson-row">
                  <IconTarget />
                  <span>
                    {set.topicName} · {c.setWord} {format.format(i + 1)} · {format.format(set.count)}
                    {c.questionsWord}
                  </span>
                  {set.done ? (
                    <span className="done-mark">{c.doneMark}</span>
                  ) : (
                    <Link className="text-link" href={set.href}>
                      {c.startSet} →
                    </Link>
                  )}
                </div>
              ))}
              {lecture.sets.length === 0 && (
                <div className="lesson-row">
                  <IconPlay />
                  <span>{c.lessonOnly}</span>
                  <Link className="text-link" href="/lessons">
                    {c.goToLessons} →
                  </Link>
                </div>
              )}
              {lecture.videoN && (
                <div className="lesson-row">
                  <IconPlay />
                  <span>
                    {c.videoClass} · {language === "bn" ? lecture.titleBn : lecture.titleEn}
                  </span>
                  <Link className="text-link" href="/lessons">
                    {c.videoClass} →
                  </Link>
                </div>
              )}
            </details>
            </div>
          ))}

          {view.librarySets.length > 0 && (
            <details className="mod">
              <summary>
                <span className="chev" aria-hidden="true">
                  ›
                </span>
                {c.libraryTitle}
                <span className="cnt">
                  {format.format(view.librarySets.length)}
                  {c.setsWord}
                </span>
              </summary>
              {view.librarySets.map((set, i) => (
                <div key={set.key} className="lesson-row">
                  <IconNotebook />
                  <span>
                    {set.topicName} · {c.setWord} {format.format(i + 1)} · {format.format(set.count)}
                    {c.questionsWord}
                  </span>
                  {set.done ? (
                    <span className="done-mark">{c.doneMark}</span>
                  ) : (
                    <Link className="text-link" href={set.href}>
                      {c.startSet} →
                    </Link>
                  )}
                </div>
              ))}
            </details>
          )}

          {course.includeLessons && (
            <details className="mod">
              <summary>
                <span className="chev" aria-hidden="true">
                  ›
                </span>
                {c.lessonsModuleTitle}
                <span className="cnt">
                  {format.format(view.lessonsDone)}/{format.format(view.lessonsTotal)}
                </span>
              </summary>
              <div className="lesson-row">
                <IconBook />
                <span>{c.lessonsModuleDesc}</span>
                <Link className="text-link" href="/lessons">
                  {c.goToLessons} →
                </Link>
              </div>
            </details>
          )}
        </section>

        <aside className="incl">
          <h2>{c.includesTitle}</h2>
          <ul>
            {course.includeLessons && (
              <li>
                <IconBook /> {format.format(lessons.length)}
                {c.lessonsWord}
              </li>
            )}
            {videoCount > 0 && (
              <li>
                <IconPlay /> {format.format(videoCount)}
                {c.videosWord}
              </li>
            )}
            <li>
              <IconTarget /> {format.format(view.totalSets)}
              {c.setsWord} · {format.format(view.totalQuestions)}
              {c.questionsWord}
            </li>
            <li>
              <IconNotebook /> {c.services[3].title}
            </li>
            <li>
              <IconChart /> {c.services[4].title}
            </li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
