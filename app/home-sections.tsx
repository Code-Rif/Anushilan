"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lessons } from "@/lib/study/lessons";
import { lessonVideos } from "@/lib/study/videos";
import {
  IconArrow,
  IconBolt,
  IconBook,
  IconChart,
  IconLayers,
  IconNotebook,
  IconPlay,
  IconRefresh,
  IconTarget,
  IconTrophy,
} from "./icons";
import Reveal from "./reveal";
import { useCopy } from "./site-shell";

const FEATURE_ICONS = [IconTarget, IconNotebook, IconPlay, IconChart, IconLayers, IconBolt, IconTrophy];
const STEP_ICONS = [IconBook, IconTarget, IconRefresh];

// What the platform offers — the existing features, presented as one grid.
function Features() {
  const { home } = useCopy();
  return (
    <section className="features" aria-labelledby="features-heading">
      <h2 id="features-heading">{home.featuresTitle}</h2>
      <p className="features-intro">{home.featuresIntro}</p>
      <div className="feature-grid">
        {home.features.map((feature, i) => {
          const Icon = FEATURE_ICONS[i];
          return (
            <Reveal key={feature.title} delay={i * 70}>
              <article className="feature-card">
                <span className="feature-icon">
                  <Icon />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// Three-step how-it-works strip.
function Steps() {
  const { home } = useCopy();
  return (
    <section className="steps" aria-labelledby="steps-heading">
      <h2 id="steps-heading">{home.stepsTitle}</h2>
      <div className="steps-grid">
        {home.steps.map((step, i) => {
          const Icon = STEP_ICONS[i];
          return (
            <Reveal key={step.title} delay={i * 110}>
              <div className="step">
                <span className="step-badge">
                  <Icon />
                </span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// Closing call-to-action band (guests: register; everyone: practise).
function CtaBand() {
  const { home } = useCopy();
  return (
    <section className="cta-band">
      <h2>{home.ctaTitle}</h2>
      <p>{home.ctaDesc}</p>
      <div className="cta-actions">
        <Link className="button cta-primary" href="/register">
          {home.ctaPrimary}
          <IconArrow className="btn-ic" />
        </Link>
        <Link className="button cta-secondary" href="/practice" prefetch={false}>
          {home.ctaSecondary}
        </Link>
      </div>
    </section>
  );
}

const SHOWCASE_IMAGES = [
  "/images/study-hero.webp",
  "/images/bcs-course.webp",
  "/images/bank-course.webp",
];
const STORY_IMAGES = [
  "/images/bcs-course.webp",
  "/images/bank-course.webp",
  "/images/study-hero.webp",
  "/images/bcs-course.webp",
];

// Auto-rotating photo showcase under the hero (v1 photos, v2 colours).
function Showcase() {
  const { home } = useCopy();
  const [index, setIndex] = useState(0);
  const count = home.slides.length;
  useEffect(() => {
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % count),
      4500,
    );
    return () => clearInterval(timer);
  }, [count]);
  const go = (next: number) => setIndex(((next % count) + count) % count);

  return (
    <div className="showcase">
      <div
        className="showcase-track"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {home.slides.map((slide, i) => (
          <div key={slide.tag} className="slide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SHOWCASE_IMAGES[i]} alt="" width={1200} height={675} />
            <div className="slide-cap">
              <small>{slide.tag}</small>
              <strong>{slide.caption}</strong>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="sc-arrow sc-prev"
        aria-label="Previous"
        onClick={() => go(index - 1)}
      >
        &#8249;
      </button>
      <button
        type="button"
        className="sc-arrow sc-next"
        aria-label="Next"
        onClick={() => go(index + 1)}
      >
        &#8250;
      </button>
      <div className="sc-dots">
        {home.slides.map((slide, i) => (
          <button
            key={slide.tag}
            type="button"
            aria-label={slide.tag}
            className={i === index ? "on" : undefined}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </div>
  );
}

// Student-stories band. The quotes are clearly-marked SAMPLE text until real
// student stories replace them (edit app/home-text.ts, both languages).
function Stories() {
  const { home } = useCopy();
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const move = (delta: number) => {
    const track = trackRef.current;
    if (!track) return;
    const visible = window.innerWidth <= 760 ? 1 : 3;
    const max = Math.max(0, home.stories.length - visible);
    const next = Math.max(0, Math.min(max, index + delta));
    setIndex(next);
    const card = track.children[0] as HTMLElement | undefined;
    if (card) {
      track.style.transform = `translateX(-${next * (card.offsetWidth + 18)}px)`;
    }
  };

  return (
    <section className="stories">
      <h2>
        {home.storiesTitle} <span className="sample-flag">{home.sampleFlag}</span>
      </h2>
      <p className="stories-sub">{home.storiesIntro}</p>
      <div className="story-track" ref={trackRef}>
        {home.stories.map((story, i) => (
          <article key={i} className="story">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={STORY_IMAGES[i]} alt="" width={640} height={360} loading="lazy" />
            <div className="story-q">&ldquo;</div>
            <p>
              {story.quote} <i>{home.sampleNote}</i>
            </p>
            <div className="story-who">
              {story.name}
              <span>{story.role}</span>
            </div>
          </article>
        ))}
      </div>
      <div className="story-nav">
        <button type="button" aria-label="Previous" onClick={() => move(-1)}>
          &#8249;
        </button>
        <button type="button" aria-label="Next" onClick={() => move(1)}>
          &#8250;
        </button>
      </div>
    </section>
  );
}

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
      <Showcase />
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
                <span className="path-go">
                  <IconArrow />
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
                <span className="path-go">
                  <IconArrow />
                </span>
              </div>
            </div>
          </Link>
          <Link className="path-card" href="/petrobangla">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="path-banner"
              src="/images/study-hero.webp"
              alt=""
              width={880}
              height={495}
              loading="lazy"
            />
            <div className="path-body">
              <span className="path-cat">{home.petroCat}</span>
              <h3>{home.petroTitle}</h3>
              <p>{home.petroDesc}</p>
              <div className="path-foot">
                <span>{home.petroLink}</span>
                <span className="path-go">
                  <IconArrow />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>
      <Features />
      <Steps />
      <Stories />
      <CtaBand />
    </>
  );
}
