import "server-only";
import { createAuthClient } from "@/lib/supabase/server";
import { lessonIds } from "./lessons";
import { getQuestionBadges, type QuestionBadge } from "./provenance";
import { SET_SIZE, chunkIds, topicFocus, type TopicAccuracy } from "./quiz-core";
import { SUBJECTS, SUBJECT_MIN_QUESTIONS, subjectForSlug, subjectName } from "./subjects";

// Read models for the study features (practice index, quizzes, notebook,
// lessons, dashboard). All access goes through the server Supabase client;
// questions/topics are public-read under RLS, user data is owner-only.
//
// NOTE on duplicates: the database itself is deduped (cleanup-dedupe.sql,
// Dec 2026), but the library groups re-present the same questions grouped
// by lecture, and a few texts legitimately appear under two topics. Reads
// therefore dedupe by question text inside each set, and headline totals
// dedupe across the whole bank — a question is never counted twice.

export type QuizMode = "topic" | "library" | "quick_mix" | "notebook" | "paper" | "subject";

export type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  // Stem figure URL (null = no figure). When optionsAreImages is true,
  // each entry of `options` is an image URL instead of text.
  imageUrl: string | null;
  optionsAreImages: boolean;
  // Provenance badge (which real past papers this question appeared in),
  // or null when the question has no paper appearance — written questions
  // render no badge row at all. Filled by attachBadges, never by the row
  // mappers.
  badge: QuestionBadge | null;
};

export type QuizData = {
  mode: QuizMode;
  title: string;
  topicId: number | null;
  libraryGroup: string | null;
  paperId: number | null;
  subject: string | null;
  questions: QuizQuestion[];
};

export type TopicSummary = { id: number; name: string; count: number };
export type LibrarySummary = { group: string; slug: string; count: number };
export type SubjectSummary = { slug: string; count: number; topics: TopicSummary[] };

export const libraryGroups = [
  { group: "Video 1", slug: "video-1" },
  { group: "Video 2", slug: "video-2" },
] as const;

export function libraryGroupForSlug(slug: string): string | null {
  return libraryGroups.find((entry) => entry.slug === slug)?.group ?? null;
}

type QuestionRow = {
  id: number;
  topic_id: number | null;
  library_group: string | null;
  question: string;
  options: unknown;
  image_url: string | null;
  options_are_images: boolean;
};

function toQuizQuestion(row: QuestionRow): QuizQuestion {
  return {
    id: row.id,
    question: row.question,
    options: toOptions(row.options),
    imageUrl: row.image_url ?? null,
    optionsAreImages: row.options_are_images ?? false,
    badge: null,
  };
}

// Fill each served question's provenance badge (see provenance.ts). Only
// the questions actually served are looked up, so sliced sets stay cheap.
async function attachBadges(questions: QuizQuestion[]): Promise<QuizQuestion[]> {
  if (questions.length === 0) return questions;
  const badges = await getQuestionBadges(questions.map((q) => q.id));
  if (badges.size === 0) return questions;
  return questions.map((q) => ({ ...q, badge: badges.get(q.id) ?? null }));
}

function toOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function dedupeByText<T extends { question: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows) {
    if (seen.has(row.question)) continue;
    seen.add(row.question);
    out.push(row);
  }
  return out;
}

function shuffled<T>(rows: T[]): T[] {
  const copy = [...rows];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}


// Embedded one-to-one joins come back typed as arrays without generated
// database types; at runtime they are single objects. Normalize both.
function firstOf(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) return (value[0] as Record<string, unknown>) ?? null;
  if (value && typeof value === "object") return value as Record<string, unknown>;
  return null;
}

async function readClient() {
  return createAuthClient({ readOnly: true });
}

// The BCS Bangla set: topics whose names are in Bangla script, plus the one
// Latin-named Bangla lecture ("Lecture 2").
function isBanglaTopicName(name: string) {
  return /[\u0980-\u09FF]/.test(name) || name === "Lecture 2";
}

export async function getPracticeIndex(): Promise<{
  topics: TopicSummary[];
  library: LibrarySummary[];
  subjects: SubjectSummary[];
  totalQuestions: number;
  banglaQuestions: number;
} | null> {
  const client = await readClient();
  if (!client) return null;
  const topicsResult = await client.from("topics").select("id, name, sort_order").order("sort_order");
  if (topicsResult.error || !topicsResult.data) return null;

  // Page through ALL approved questions: PostgREST caps one response at
  // 1000 rows and the bank passed that size in Dec 2026, so a single
  // limited fetch silently undercounts topics and subjects (whole
  // sections dropped below the minimum-20 floor).
  const questionRows: QuestionRow[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client
      .from("questions")
      .select("id, topic_id, library_group, question")
      .eq("status", "approved")
      .order("id")
      .range(offset, offset + 999);
    if (error) return null;
    const page = (data ?? []) as QuestionRow[];
    questionRows.push(...page);
    if (page.length < 1000) break;
  }

  // Topic → subject mapping (migration 0005). A separate, guarded query:
  // before the migration runs, topics has no subject column and the
  // practice page simply shows no subject sections yet.
  const subjectByTopic = new Map<number, string>();
  const { data: subjectRows } = await client.from("topics").select("id, subject");
  for (const row of (subjectRows ?? []) as { id: number; subject: string | null }[]) {
    if (row.subject) subjectByTopic.set(row.id, row.subject);
  }

  const banglaTopicIds = new Set(
    topicsResult.data
      .filter((topic) => isBanglaTopicName(topic.name as string))
      .map((topic) => topic.id as number),
  );
  const rows = questionRows;
  const topicCounts = new Map<number, Set<string>>();
  const subjectCounts = new Map<string, Set<string>>();
  const libraryCounts = new Map<string, Set<string>>();
  // Distinct question texts across the WHOLE bank. The library groups are
  // re-groupings of topic questions by lecture, so keying this set by
  // section (the old bug) double-counted all 98 library questions.
  const allTexts = new Set<string>();
  const banglaTexts = new Set<string>();
  for (const row of rows) {
    allTexts.add(row.question);
    if (row.topic_id !== null) {
      const set = topicCounts.get(row.topic_id) ?? new Set<string>();
      set.add(row.question);
      topicCounts.set(row.topic_id, set);
      if (banglaTopicIds.has(row.topic_id)) banglaTexts.add(row.question);
      const subject = subjectByTopic.get(row.topic_id);
      if (subject) {
        const subjectSet = subjectCounts.get(subject) ?? new Set<string>();
        subjectSet.add(row.question);
        subjectCounts.set(subject, subjectSet);
      }
    }
    if (row.library_group !== null) {
      const set = libraryCounts.get(row.library_group) ?? new Set<string>();
      set.add(row.question);
      libraryCounts.set(row.library_group, set);
    }
  }

  const topics = topicsResult.data
    .map((topic) => ({
      id: topic.id as number,
      name: topic.name as string,
      count: topicCounts.get(topic.id as number)?.size ?? 0,
    }))
    .filter((topic) => topic.count > 0);
  const library = libraryGroups.map(({ group, slug }) => ({
    group,
    slug,
    count: libraryCounts.get(group)?.size ?? 0,
  }));
  // Subject sections for /practice, in syllabus order. The standing
  // minimum-20 rule is enforced here: a subject below the floor is not
  // offered to students at all (all 12 clear it today).
  // Per-subject topic lists for the practice cards' topic pills, in the
  // topics' sort order. Only topics holding approved questions appear
  // (Quick Mix holds none and stays a separate mode, never a pill).
  const topicsBySubject = new Map<string, TopicSummary[]>();
  for (const topic of topics) {
    const subject = subjectByTopic.get(topic.id);
    if (!subject) continue;
    const list = topicsBySubject.get(subject) ?? [];
    list.push(topic);
    topicsBySubject.set(subject, list);
  }
  const subjects = SUBJECTS.map(({ slug }) => ({
    slug,
    count: subjectCounts.get(slug)?.size ?? 0,
    topics: topicsBySubject.get(slug) ?? [],
  })).filter((subject) => subject.count >= SUBJECT_MIN_QUESTIONS);
  return {
    topics,
    library,
    subjects,
    totalQuestions: allTexts.size,
    banglaQuestions: banglaTexts.size,
  };
}

async function fetchQuestions(filter: {
  topicId?: number;
  topicIds?: number[];
  libraryGroup?: string;
  topicOnly?: boolean;
}): Promise<QuizQuestion[] | null> {
  const client = await readClient();
  if (!client) return null;
  let query = client
    .from("questions")
    .select("id, topic_id, library_group, question, options, image_url, options_are_images")
    .eq("status", "approved")
    .order("id")
    .limit(1000);
  if (filter.topicId !== undefined) query = query.eq("topic_id", filter.topicId);
  if (filter.topicIds !== undefined) query = query.in("topic_id", filter.topicIds);
  if (filter.libraryGroup !== undefined) query = query.eq("library_group", filter.libraryGroup);
  if (filter.topicOnly) query = query.not("topic_id", "is", null);
  const { data, error } = await query;
  if (error || !data) return null;
  const rows = dedupeByText(data as QuestionRow[]);
  return rows.map(toQuizQuestion);
}

// Rif's rule (2026-12-04, revised 2026-12-05): no topic quiz set may
// contain more than 30 questions. Bigger topics and library groups are
// served in parts of at most SET_SIZE. Full exam papers and standalone
// sets that arrive whole (no topic split) are exempt — see loadPaperQuiz.
// SET_SIZE itself is defined once in quiz-core.ts and re-exported here so
// existing imports from this module keep working.
export { SET_SIZE };

export type QuizSlice = { offset: number; limit: number; suffix: string };

export async function loadTopicQuiz(topicId: number, slice?: QuizSlice): Promise<QuizData | null> {
  const client = await readClient();
  if (!client) return null;
  const { data: topic } = await client.from("topics").select("id, name").eq("id", topicId).maybeSingle();
  if (!topic) return null;
  const all = await fetchQuestions({ topicId });
  if (!all) return null;
  const sliced = slice ? all.slice(slice.offset, slice.offset + slice.limit) : all;
  if (sliced.length === 0) return null;
  const questions = await attachBadges(sliced);
  return {
    mode: "topic",
    title: (topic.name as string) + (slice ? slice.suffix : ""),
    topicId,
    libraryGroup: null,
    paperId: null,
    subject: null,
    questions,
  };
}

export async function loadLibraryQuiz(group: string, slice?: QuizSlice): Promise<QuizData | null> {
  const all = await fetchQuestions({ libraryGroup: group });
  if (!all) return null;
  const sliced = slice ? all.slice(slice.offset, slice.offset + slice.limit) : all;
  if (sliced.length === 0) return null;
  const questions = await attachBadges(sliced);
  return {
    mode: "library",
    title: group + (slice ? slice.suffix : ""),
    topicId: null,
    libraryGroup: group,
    paperId: null,
    subject: null,
    questions,
  };
}

// A subject sitting: the union of the subject's topics' approved
// questions (deduped by text, id order), chunked by the same SET_SIZE
// rule as topic quizzes. Topics stay the storage unit; the subject is
// only the practice-page grouping (migration 0005).
export async function loadSubjectQuiz(slug: string, slice?: QuizSlice): Promise<QuizData | null> {
  const meta = subjectForSlug(slug);
  if (!meta) return null;
  const client = await readClient();
  if (!client) return null;
  const { data: topicRows, error } = await client
    .from("topics")
    .select("id")
    .eq("subject", slug)
    .order("id");
  if (error || !topicRows || topicRows.length === 0) return null;
  const topicIds = topicRows.map((row) => (row as { id: number }).id);
  const all = await fetchQuestions({ topicIds });
  if (!all) return null;
  const sliced = slice ? all.slice(slice.offset, slice.offset + slice.limit) : all;
  if (sliced.length === 0) return null;
  const questions = await attachBadges(sliced);
  return {
    mode: "subject",
    title: meta.bn + (slice ? slice.suffix : ""),
    topicId: null,
    libraryGroup: null,
    paperId: null,
    subject: slug,
    questions,
  };
}

// A full past paper as one sitting. Papers are exempt from the ≤30 set
// rule: every approved question of the paper is served, in the paper's own
// order (paper_questions.position). Questions still waiting in the approval
// queue are simply not served yet — the archive counts them truthfully.
export async function loadPaperQuiz(paperId: number): Promise<QuizData | null> {
  const client = await readClient();
  if (!client) return null;
  const { data: paper } = await client
    .from("papers")
    .select("id, title")
    .eq("id", paperId)
    .maybeSingle();
  if (!paper) return null;
  const { data, error } = await client
    .from("paper_questions")
    .select("position, questions ( id, question, options, status, image_url, options_are_images )")
    .eq("paper_id", paperId)
    .order("position")
    .limit(1000);
  if (error || !data) return null;
  const served = data
    .map((row) => firstOf((row as { questions: unknown }).questions))
    .filter(
      (q): q is Record<string, unknown> => q !== null && q.status === "approved",
    )
    .map((q) => ({
      id: q.id as number,
      question: q.question as string,
      options: toOptions(q.options),
      imageUrl: (q.image_url as string | null) ?? null,
      optionsAreImages: (q.options_are_images as boolean | undefined) ?? false,
      badge: null,
    }));
  if (served.length === 0) return null;
  const questions = await attachBadges(served);
  return {
    mode: "paper",
    title: paper.title as string,
    topicId: null,
    libraryGroup: null,
    paperId,
    subject: null,
    questions,
  };
}

// Ids + texts only (no options) — the set builders and counters use this
// instead of fetchQuestions so course pages stay fast.
async function fetchQuestionIds(filter: {
  topicId?: number;
  libraryGroup?: string;
}): Promise<QuizQuestion[] | null> {
  const client = await readClient();
  if (!client) return null;
  let query = client
    .from("questions")
    .select("id, topic_id, library_group, question")
    .eq("status", "approved")
    .order("id")
    .limit(1000);
  if (filter.topicId !== undefined) query = query.eq("topic_id", filter.topicId);
  if (filter.libraryGroup !== undefined) query = query.eq("library_group", filter.libraryGroup);
  const { data, error } = await query;
  if (error || !data) return null;
  const rows = dedupeByText(data as QuestionRow[]);
  return rows.map((row) => ({
    id: row.id,
    question: row.question,
    options: [],
    imageUrl: null,
    optionsAreImages: false,
    badge: null,
  }));
}

// The ≤30 sets of a topic: question ids per set, in serving order.
export async function getTopicSets(
  topicId: number,
): Promise<{ sets: { offset: number; ids: number[] }[] } | null> {
  const questions = await fetchQuestionIds({ topicId });
  if (!questions) return null;
  return { sets: chunkIds(questions.map((q) => q.id), SET_SIZE) };
}

export async function getLibrarySets(
  group: string,
): Promise<{ sets: { offset: number; ids: number[] }[] } | null> {
  const questions = await fetchQuestionIds({ libraryGroup: group });
  if (!questions) return null;
  return { sets: chunkIds(questions.map((q) => q.id), SET_SIZE) };
}

// Question ids from a contiguous range of a topic (for lectures that take
// half a topic, e.g. সমাস split across two lectures).
export async function getTopicRangeIds(
  topicId: number,
  offset: number,
  limit: number,
): Promise<number[] | null> {
  const questions = await fetchQuestionIds({ topicId });
  if (!questions) return null;
  return questions.slice(offset, offset + limit).map((q) => q.id);
}

export async function getTopicQuestionCount(topicId: number): Promise<number | null> {
  const questions = await fetchQuestionIds({ topicId });
  return questions ? questions.length : null;
}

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

export async function loadQuickMixQuiz(count = 20): Promise<QuizData | null> {
  const all = await fetchQuestions({ topicOnly: true });
  if (!all) return null;
  const questions = await attachBadges(shuffled(all).slice(0, count));
  return {
    mode: "quick_mix",
    title: "Quick Mix",
    topicId: null,
    libraryGroup: null,
    paperId: null,
    subject: null,
    questions,
  };
}

export async function loadNotebookQuiz(userId: string): Promise<QuizData | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("mistakes")
    .select("question_id, questions ( id, question, options, image_url, options_are_images )")
    .eq("user_id", userId)
    .eq("resolved", false)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error || !data) return null;
  const rows = data
    .map((row) => firstOf((row as { questions: unknown }).questions))
    .filter((q): q is Record<string, unknown> => q !== null)
    .map((q) => q as unknown as QuestionRow);
  const questions = await attachBadges(dedupeByText(rows).map(toQuizQuestion));
  return {
    mode: "notebook",
    title: "Mistake Notebook",
    topicId: null,
    libraryGroup: null,
    paperId: null,
    subject: null,
    questions,
  };
}

export type NotebookEntry = {
  questionId: number;
  status: "wrong" | "skipped";
  question: string;
  options: string[];
  correctIndex: number;
  imageUrl: string | null;
  optionsAreImages: boolean;
  // Provenance badge, as on QuizQuestion — null when the question never
  // appeared in a real past paper.
  badge: QuestionBadge | null;
};

export async function getNotebookEntries(userId: string): Promise<NotebookEntry[] | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("mistakes")
    .select("status, questions ( id, question, options, correct_index, image_url, options_are_images )")
    .eq("user_id", userId)
    .eq("resolved", false)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error || !data) return null;
  const entries = data
    .map((row): NotebookEntry | null => {
      const typed = row as { status: "wrong" | "skipped"; questions: unknown };
      const question = firstOf(typed.questions) as {
        id: number;
        question: string;
        options: unknown;
        correct_index: number;
        image_url: string | null;
        options_are_images: boolean;
      } | null;
      if (!question) return null;
      return {
        questionId: question.id,
        status: typed.status,
        question: question.question,
        options: toOptions(question.options),
        correctIndex: question.correct_index,
        imageUrl: question.image_url ?? null,
        optionsAreImages: question.options_are_images ?? false,
        badge: null,
      };
    })
    .filter((entry): entry is NotebookEntry => entry !== null);
  const badges = await getQuestionBadges(entries.map((entry) => entry.questionId));
  if (badges.size === 0) return entries;
  return entries.map((entry) => ({ ...entry, badge: badges.get(entry.questionId) ?? null }));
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
  // Same guarded pattern for subject sittings (migration 0005): before
  // the migration runs, quiz_attempts has no subject column and labels
  // fall back to "Subject quiz".
  const subjectByAttempt = new Map<string, string>();
  if (attempts.some((a) => a.mode === "subject")) {
    const { data: subjectRows } = await client
      .from("quiz_attempts")
      .select("id, subject")
      .eq("user_id", userId)
      .eq("mode", "subject")
      .limit(100);
    for (const row of (subjectRows ?? []) as { id: string; subject: string | null }[]) {
      if (row.subject !== null) subjectByAttempt.set(row.id, row.subject);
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
        : a.mode === "subject"
          ? (subjectByAttempt.has(a.id) ? subjectName(subjectByAttempt.get(a.id)!, "bn") : "Subject quiz")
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

export type TopicFocusEntry = TopicAccuracy & { name: string };

export type DashboardTopicFocus = {
  spotlight: TopicFocusEntry[];
  ranked: TopicFocusEntry[];
  learning: TopicFocusEntry[];
};

// Weak-topic focus for the dashboard (panel verdict 2026-12-08): pooled
// per-topic accuracy over ALL of the user's saved attempts — the counting
// rules live in topicFocus (quiz-core.ts). Answers are paged through in
// full: PostgREST caps one response at 1000 rows and a keen user passes
// that quickly. Library questions have no topic and drop out of the
// aggregation there (topicId null).
export async function getTopicFocus(userId: string): Promise<DashboardTopicFocus | null> {
  const client = await readClient();
  if (!client) return null;

  type AnswerRow = { question_id: number; selected_index: number | null; is_correct: boolean };
  const answers: AnswerRow[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client
      .from("attempt_answers")
      .select("question_id, selected_index, is_correct, quiz_attempts!inner(user_id)")
      .eq("quiz_attempts.user_id", userId)
      .order("id")
      .range(offset, offset + 999);
    if (error || !data) return null;
    const page = data as unknown as AnswerRow[];
    answers.push(...page);
    if (page.length < 1000) break;
  }
  if (answers.length === 0) return { spotlight: [], ranked: [], learning: [] };

  const questionIds = [...new Set(answers.map((a) => a.question_id))];
  const topicByQuestion = new Map<number, number | null>();
  for (let start = 0; start < questionIds.length; start += 500) {
    const { data, error } = await client
      .from("questions")
      .select("id, topic_id")
      .in("id", questionIds.slice(start, start + 500));
    if (error || !data) return null;
    for (const row of data as { id: number; topic_id: number | null }[]) {
      topicByQuestion.set(row.id, row.topic_id);
    }
  }
  const { data: topicRows, error: topicsError } = await client.from("topics").select("id, name");
  if (topicsError || !topicRows) return null;
  const topicNames = new Map(
    (topicRows as { id: number; name: string }[]).map((t) => [t.id, t.name]),
  );

  const focus = topicFocus(
    answers.map((a) => ({
      topicId: topicByQuestion.get(a.question_id) ?? null,
      selected: a.selected_index,
      isCorrect: a.is_correct,
    })),
  );
  const named = (entry: TopicAccuracy): TopicFocusEntry => ({
    ...entry,
    name: topicNames.get(entry.topicId) ?? "Topic quiz",
  });
  return {
    spotlight: focus.spotlight.map(named),
    ranked: focus.ranked.map(named),
    learning: focus.learning.map(named),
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
