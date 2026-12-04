"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { lessonIds } from "./lessons";
import type { QuizMode } from "./data";

export type SubmittedAnswer = { questionId: number; selected: number | null };

export type ReviewItem = {
  questionId: number;
  question: string;
  options: string[];
  selected: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string | null;
};

export type SubmitResult = {
  saved: boolean;
  correct: number;
  total: number;
  review: ReviewItem[];
};

type AnswerRow = {
  id: number;
  question: string;
  options: unknown;
  correct_index: number;
  explanation: string | null;
};

function toOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

const validModes: QuizMode[] = ["topic", "library", "quick_mix", "notebook"];

export async function submitAttempt(input: {
  mode: QuizMode;
  topicId: number | null;
  libraryGroup: string | null;
  durationSeconds: number;
  answers: SubmittedAnswer[];
}): Promise<SubmitResult | { error: "unavailable" }> {
  if (!validModes.includes(input.mode) || !Array.isArray(input.answers)) return { error: "unavailable" };
  const answers = input.answers
    .filter(
      (a) =>
        Number.isInteger(a.questionId) &&
        (a.selected === null || (Number.isInteger(a.selected) && a.selected >= 0 && a.selected <= 3)),
    )
    .slice(0, 300);
  if (answers.length === 0) return { error: "unavailable" };

  const client = await createAuthClient();
  if (!client) return { error: "unavailable" };

  const ids = [...new Set(answers.map((a) => a.questionId))];
  const { data: rows, error } = await client
    .from("questions")
    .select("id, question, options, correct_index, explanation")
    .in("id", ids);
  if (error || !rows) return { error: "unavailable" };
  const byId = new Map((rows as AnswerRow[]).map((row) => [row.id, row]));

  const review: ReviewItem[] = [];
  for (const answer of answers) {
    const row = byId.get(answer.questionId);
    if (!row) continue;
    review.push({
      questionId: row.id,
      question: row.question,
      options: toOptions(row.options),
      selected: answer.selected,
      correctIndex: row.correct_index,
      isCorrect: answer.selected !== null && answer.selected === row.correct_index,
      explanation: row.explanation,
    });
  }
  const correct = review.filter((item) => item.isCorrect).length;
  const result: SubmitResult = { saved: false, correct, total: review.length, review };

  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return result;

  // Mistake Notebook bookkeeping applies to every mode: a wrong or skipped
  // question lands in the notebook; a correct answer resolves it.
  const wrongOrSkipped = review.filter((item) => !item.isCorrect);
  const correctItems = review.filter((item) => item.isCorrect);
  if (wrongOrSkipped.length > 0) {
    await client.from("mistakes").upsert(
      wrongOrSkipped.map((item) => ({
        user_id: user.id,
        question_id: item.questionId,
        status: item.selected === null ? "skipped" : "wrong",
        resolved: false,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "user_id,question_id" },
    );
  }
  if (correctItems.length > 0) {
    await client
      .from("mistakes")
      .update({ resolved: true, updated_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .in("question_id", correctItems.map((item) => item.questionId))
      .eq("resolved", false);
  }

  // Notebook practice only updates the notebook (it is a review of old
  // mistakes, not a new exam sitting), so no attempt row is written for it.
  if (input.mode === "notebook") return { ...result, saved: true };

  const { data: attempt, error: attemptError } = await client
    .from("quiz_attempts")
    .insert({
      user_id: user.id,
      topic_id: input.mode === "topic" ? input.topicId : null,
      library_group: input.mode === "library" ? input.libraryGroup : null,
      mode: input.mode,
      total_questions: review.length,
      correct_count: correct,
      duration_seconds: Math.max(0, Math.min(Math.round(input.durationSeconds) || 0, 86400)),
    })
    .select("id")
    .single();
  if (attemptError || !attempt) return result;

  await client.from("attempt_answers").insert(
    review.map((item) => ({
      attempt_id: attempt.id,
      question_id: item.questionId,
      selected_index: item.selected,
      is_correct: item.isCorrect,
    })),
  );
  return { ...result, saved: true };
}

export async function toggleLesson(
  lessonId: string,
  completed: boolean,
): Promise<{ ok: boolean; signedIn: boolean }> {
  if (!lessonIds.includes(lessonId)) return { ok: false, signedIn: false };
  const client = await createAuthClient();
  if (!client) return { ok: false, signedIn: false };
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return { ok: false, signedIn: false };

  if (completed) {
    const { error } = await client.from("lesson_progress").upsert(
      { user_id: user.id, lesson_id: lessonId, completed: true, completed_at: new Date().toISOString() },
      { onConflict: "user_id,lesson_id" },
    );
    return { ok: !error, signedIn: true };
  }
  const { error } = await client
    .from("lesson_progress")
    .delete()
    .eq("user_id", user.id)
    .eq("lesson_id", lessonId);
  return { ok: !error, signedIn: true };
}

export async function enrollCourse(slug: string): Promise<{ ok: boolean }> {
  const { COURSES } = await import("./courses");
  if (!COURSES.some((c) => c.slug === slug)) return { ok: false };
  const client = await createAuthClient();
  if (!client) return { ok: false };
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return { ok: false };
  const { error } = await client
    .from("enrollments")
    .insert({ user_id: user.id, course_slug: slug });
  // 23505 = already enrolled — that is success for this action.
  if (error && error.code !== "23505") return { ok: false };
  return { ok: true };
}
