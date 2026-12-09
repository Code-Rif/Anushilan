"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { courseVideoCount, type CourseDef } from "@/lib/study/courses";
import { lessons } from "@/lib/study/lessons";
import { IconBook, IconChart, IconNotebook, IconPlay, IconTarget } from "../icons";
import Reveal from "../reveal";
import { useCopy } from "../site-shell";
import { coursesText } from "../courses-text";
import "../study.css";

export type CourseCardData = {
  course: CourseDef;
  totalSets: number;
  totalQuestions: number;
  doneSets: number;
  enrolled: boolean;
};

const SERVICE_ICONS = [IconPlay, IconBook, IconTarget, IconNotebook, IconChart];
const FILTERS = ["all", "bank", "bcs", "starter", "petrobangla"] as const;

export default function CoursesScreen({ cards }: { cards: CourseCardData[] }) {
  const { language } = useCopy();
  const c = coursesText[language];
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const filterLabel = {
    all: c.filterAll,
    bank: c.filterBank,
    bcs: c.filterBcs,
    starter: c.filterStarter,
    petrobangla: c.filterPetro,
  } as const;

  return (
    <main className="frame courses-main">
      <h1>{c.catalogueTitle}</h1>
      <p className="practice-intro">{c.catalogueIntro}</p>

      <div className="chip-row" role="group" aria-label={c.catalogueTitle}>
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={filter === f ? "chip on" : "chip"}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {filterLabel[f]}
          </button>
        ))}
      </div>

      <div className="course-grid">
        {cards
          .filter((card) => filter === "all" || card.course.category === filter)
          .map((card, i) => {
            const course = card.course;
            const videoCount = courseVideoCount(course);
            const percent =
              card.totalSets > 0 ? Math.round((card.doneSets / card.totalSets) * 100) : 0;
            return (
              <Reveal key={course.slug} delay={i * 70}>
                <article className="course-card">
                  <div className="course-cover">
                    <Image src={course.cover} alt="" width={800} height={420} />
                    <span className="course-badge">{c.free}</span>
                    <span className="course-admit">{c.enrolling}</span>
                  </div>
                  <div className="course-body">
                    <span className="course-cat">{language === "bn" ? course.tagBn : course.tagEn}</span>
                    <h3>{language === "bn" ? course.titleBn : course.titleEn}</h3>
                    <p>{language === "bn" ? course.descBn : course.descEn}</p>
                    <ul className="course-contents">
                      {course.includeLessons && (
                        <li>{format.format(lessons.length)}{c.lessonsWord}</li>
                      )}
                      {videoCount > 0 && (
                        <li>{format.format(videoCount)}{c.videosWord}</li>
                      )}
                      <li>
                        {format.format(card.totalSets)}{c.setsWord} · {format.format(card.totalQuestions)}
                        {c.questionsWord}
                      </li>
                    </ul>
                    {card.enrolled && (
                      <div className="course-prog">
                        <div className="course-bar">
                          <i style={{ width: `${percent}%` }} />
                        </div>
                        <small>
                          {c.enrolledLabel} · {format.format(percent)}% {c.completedLabel}
                        </small>
                      </div>
                    )}
                    <div className="course-foot">
                      <Link className="button primary" href={`/courses/${course.slug}`}>
                        {card.enrolled ? c.continueCourse : c.viewCourse}
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
      </div>

      <section className="services">
        <Reveal>
          <h2>{c.servicesTitle}</h2>
          <p>{c.servicesIntro}</p>
        </Reveal>
        <div className="svc-grid">
          {c.services.map((service, i) => {
            const Icon = SERVICE_ICONS[i];
            return (
              <Reveal key={service.title} delay={i * 60}>
                <div className="svc">
                  <span className="svc-ic">
                    <Icon />
                  </span>
                  <b>{service.title}</b>
                  <small>{service.desc}</small>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </main>
  );
}
