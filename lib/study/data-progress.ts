import "server-only";
import { createAuthClient } from "@/lib/supabase/server";
import { lessonIds } from "./lessons";
import { firstOf, readClient, toOptions } from "./data-shared";

// Learner progress read models (attempts, enrollments, notebook, lessons,
// dashboard). Split out of data.ts (2026-12-06 refactor); data.ts
// re-exports this module's API.

// Every question the user has answered in a saved attempt (any mode).
// Used to mark course sets as done — a set counts as done when at least
// one of its questions appears in the user's attempt history.
export async function getAttemptedQuestionIds(userId: string): Promise<Set<number> | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("attempt_answers")
    .select("question_id, quiz_attempts!inner(user_id)")
    .eq("quiz_attempts.user_id", userId)
    .limit(10000);
  if (error || !data) return null;
  return new Set(data.map((row) => (row as { question_id: number }).question_id));
}

// Course slugs the user is enrolled in. Returns null when the enrollments
// table cannot be read (e.g. the SQL has not been run yet).
export async function getEnrollments(userId: string): Promise<string[] | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("enrollments")
    .select("course_slug")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return null;
  return data.map((row) => (row as { course_slug: string }).course_slug);
}

export type NotebookEntry = {
  questionId: number;
  status: "wrong" | "skipped";
  question: string;
  options: string[];
  correctIndex: number;
};

export async function getNotebookEntries(userId: string): Promise<NotebookEntry[] | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("mistakes")
    .select("status, questions ( id, question, options, correct_index )")
    .eq("user_id", userId)
    .eq("resolved", false)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error || !data) return null;
  return data
    .map((row) => {
      const typed = row as { status: "wrong" | "skipped"; questions: unknown };
      const question = firstOf(typed.questions) as {
        id: number;
        question: string;
        options: unknown;
        correct_index: number;
      } | null;
      if (!question) return null;
      return {
        questionId: question.id,
        status: typed.status,
        question: question.question,
        options: toOptions(question.options),
        correctIndex: question.correct_index,
      } satisfies NotebookEntry;
    })
    .filter((entry): entry is NotebookEntry => entry !== null);
}

export async function getCompletedLessonIds(userId: string): Promise<string[] | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("completed", true);
  if (error || !data) return null;
  const valid = new Set(lessonIds);
  return data
    .map((row) => (row as { lesson_id: string }).lesson_id)
    .filter((id) => valid.has(id));
}

export type RecentAttempt = {
  id: string;
  label: string;
  correct: number;
  total: number;
  createdAt: string;
};

export type DashboardStats = {
  attempts: number;
  averagePercent: number | null;
  lessonsDone: number;
  openMistakes: number;
  recent: RecentAttempt[];
};

export async function getDashboardStats(userId: string): Promise<DashboardStats | null> {
  const client = await readClient();
  if (!client) return null;
  const [attemptsResult, lessonsResult, mistakesResult, topicsResult, papersResult] = await Promise.all([
    client
      .from("quiz_attempts")
      .select("id, topic_id, library_group, mode, total_questions, correct_count, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
    client.from("lesson_progress").select("lesson_id").eq("user_id", userId).eq("completed", true),
    client.from("mistakes").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("resolved", false),
    client.from("topics").select("id, name"),
    client.from("papers").select("id, title"),
  ]);
  if (attemptsResult.error || !attemptsResult.data) return null;

  const attempts = attemptsResult.data as {
    id: string;
    topic_id: number | null;
    library_group: string | null;
    mode: string;
    total_questions: number;
    correct_count: number;
    created_at: string;
  }[];
  const topicNames = new Map(
    ((topicsResult.data ?? []) as { id: number; name: string }[]).map((t) => [t.id, t.name]),
  );
  const paperNames = new Map(
    ((papersResult.data ?? []) as { id: number; title: string }[]).map((p) => [p.id, p.title]),
  );
  // Which paper each paper-mode attempt belongs to. A separate, guarded
  // query: before migration 0002 runs, quiz_attempts has no paper_id column
  // and this simply yields an empty map (labels fall back to "Paper").
  const paperByAttempt = new Map<string, number>();
  if (attempts.some((a) => a.mode === "paper")) {
    const { data: paperRows } = await client
      .from("quiz_attempts")
      .select("id, paper_id")
      .eq("user_id", userId)
      .eq("mode", "paper")
      .limit(100);
    for (const row of (paperRows ?? []) as { id: string; paper_id: number | null }[]) {
      if (row.paper_id !== null) paperByAttempt.set(row.id, row.paper_id);
    }
  }
  const averagePercent = attempts.length
    ? Math.round(
        (attempts.reduce((sum, a) => sum + a.correct_count / Math.max(a.total_questions, 1), 0) /
          attempts.length) *
          100,
      )
    : null;
  const labelFor = (a: (typeof attempts)[number]) =>
    a.mode === "quick_mix"
      ? "Quick Mix"
      : a.mode === "paper"
        ? (paperByAttempt.has(a.id) ? paperNames.get(paperByAttempt.get(a.id)!) ?? "Paper" : "Paper")
        : a.library_group ?? (a.topic_id !== null ? topicNames.get(a.topic_id) ?? "Topic quiz" : "Topic quiz");
  return {
    attempts: attempts.length,
    averagePercent,
    lessonsDone: lessonsResult.data?.length ?? 0,
    openMistakes: mistakesResult.count ?? 0,
    recent: attempts.slice(0, 5).map((a) => ({
      id: a.id,
      label: labelFor(a),
      correct: a.correct_count,
      total: a.total_questions,
      createdAt: a.created_at,
    })),
  };
}

export async function getCurrentUser(): Promise<{ id: string; email: string } | null> {
  const client = await createAuthClient({ readOnly: true });
  if (!client) return null;
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email || !user.email_confirmed_at) return null;
  return { id: user.id, email: user.email };
}

