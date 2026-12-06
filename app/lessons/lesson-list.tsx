"use client";

import Link from "next/link";
import { useState } from "react";
import { toggleLesson } from "@/lib/study/actions";
import { lessonModules, lessons } from "@/lib/study/lessons";
import { lessonVideos } from "@/lib/study/videos";
import { useCopy } from "../_components/site-shell";
import "../study.css";

export default function LessonList({
  initialCompleted,
  signedIn,
  topicIdByName,
}: {
  initialCompleted: string[];
  signedIn: boolean;
  topicIdByName: Record<string, number>;
}) {
  const { language, t } = useCopy();
  const format = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en");
  const [completed, setCompleted] = useState<Set<string>>(() => new Set(initialCompleted));
  const [busy, setBusy] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  async function toggle(lessonId: string) {
    if (!signedIn) {
      setNeedsLogin(true);
      return;
    }
    const nextValue = !completed.has(lessonId);
    setBusy(lessonId);
    const response = await toggleLesson(lessonId, nextValue);
    setBusy(null);
    if (!response.signedIn) {
      setNeedsLogin(true);
      return;
    }
    if (response.ok) {
      setCompleted((previous) => {
        const next = new Set(previous);
        if (nextValue) next.add(lessonId);
        else next.delete(lessonId);
        return next;
      });
    }
  }

  return (
    <main className="frame practice-main">
      <h1>{t.lessonsTitle}</h1>
      <p className="practice-intro">{t.lessonsIntro}</p>
      <p className="lesson-summary">
        {format.format(completed.size)} / {format.format(lessons.length)} {t.doneLabel}
      </p>
      {needsLogin && (
        <p className="notice" role="alert">
          {t.lessonLoginNote}{" "}
          <Link href="/login" className="text-link">
            {t.login}
          </Link>
        </p>
      )}
      {lessonModules.map((module) => (
        <section key={module} aria-labelledby={`module-${module}`}>
          <h2 id={`module-${module}`}>
            {t.moduleWord}: {module}
          </h2>
          <div className="practice-grid">
            {lessons
              .filter((lesson) => lesson.module === module)
              .map((lesson) => {
                const isDone = completed.has(lesson.id);
                const topicId = lesson.topic ? topicIdByName[lesson.topic] : undefined;
                return (
                  <article key={lesson.id} className="practice-card">
                    <h3>{lesson.title}</h3>
                    {topicId !== undefined && (
                      <p>
                        <Link className="text-link" href={`/quiz/topic/${topicId}`}>
                          {t.practiceTopic} <span aria-hidden="true">→</span>
                        </Link>
                      </p>
                    )}
                    <button
                      type="button"
                      className={`button ${isDone ? "primary" : "outline"}`}
                      onClick={() => toggle(lesson.id)}
                      disabled={busy === lesson.id}
                      aria-pressed={isDone}
                    >
                      {busy === lesson.id ? t.pending : isDone ? `✓ ${t.doneLabel}` : t.markDone}
                    </button>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
      <section aria-labelledby="video-lessons">
        <h2 id="video-lessons">{t.videosTitle}</h2>
        <p className="practice-intro">{t.videosIntro}</p>
        <div className="video-grid">
          {lessonVideos.map((video) => {
            const topicId = video.topic ? topicIdByName[video.topic] : undefined;
            return (
              <article key={video.n} className="practice-card video-card">
                <h3>
                  Video {video.n} — {video.title}
                </h3>
                <iframe
                  className="video-frame"
                  src={`https://www.youtube.com/embed/${video.youtubeId}?rel=0`}
                  title={`Video ${video.n} — ${video.title}`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                {topicId !== undefined && (
                  <p>
                    <Link className="text-link" href={`/quiz/topic/${topicId}`}>
                      {t.practiceTopic} <span aria-hidden="true">→</span>
                    </Link>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
