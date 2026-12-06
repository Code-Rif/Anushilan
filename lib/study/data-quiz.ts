import "server-only";
import { chunkIds } from "./quiz-core";
import type { QuestionRow, QuizQuestion } from "./data-shared";
import { dedupeByText, firstOf, readClient, shuffled, toOptions } from "./data-shared";

// Quiz loading read models. Split out of data.ts (2026-12-06 refactor);
// data.ts re-exports this module's API.

export type QuizMode = "topic" | "library" | "quick_mix" | "notebook" | "paper";

export type QuizData = {
  mode: QuizMode;
  title: string;
  topicId: number | null;
  libraryGroup: string | null;
  paperId: number | null;
  questions: QuizQuestion[];
};

async function fetchQuestions(filter: {
  topicId?: number;
  libraryGroup?: string;
  topicOnly?: boolean;
}): Promise<QuizQuestion[] | null> {
  const client = await readClient();
  if (!client) return null;
  let query = client
    .from("questions")
    .select("id, topic_id, library_group, question, options")
    .eq("status", "approved")
    .order("id")
    .limit(1000);
  if (filter.topicId !== undefined) query = query.eq("topic_id", filter.topicId);
  if (filter.libraryGroup !== undefined) query = query.eq("library_group", filter.libraryGroup);
  if (filter.topicOnly) query = query.not("topic_id", "is", null);
  const { data, error } = await query;
  if (error || !data) return null;
  const rows = dedupeByText(data as QuestionRow[]);
  return rows.map((row) => ({ id: row.id, question: row.question, options: toOptions(row.options) }));
}

// Rif's rule (2026-12-04, revised 2026-12-05): no topic quiz set may
// contain more than 30 questions. Bigger topics and library groups are
// served in parts of at most SET_SIZE. Full exam papers and standalone
// sets that arrive whole (no topic split) are exempt — see loadPaperQuiz.
export const SET_SIZE = 30;

export type QuizSlice = { offset: number; limit: number; suffix: string };

export async function loadTopicQuiz(topicId: number, slice?: QuizSlice): Promise<QuizData | null> {
  const client = await readClient();
  if (!client) return null;
  const { data: topic } = await client.from("topics").select("id, name").eq("id", topicId).maybeSingle();
  if (!topic) return null;
  const all = await fetchQuestions({ topicId });
  if (!all) return null;
  const questions = slice ? all.slice(slice.offset, slice.offset + slice.limit) : all;
  if (questions.length === 0) return null;
  return {
    mode: "topic",
    title: (topic.name as string) + (slice ? slice.suffix : ""),
    topicId,
    libraryGroup: null,
    paperId: null,
    questions,
  };
}

export async function loadLibraryQuiz(group: string, slice?: QuizSlice): Promise<QuizData | null> {
  const all = await fetchQuestions({ libraryGroup: group });
  if (!all) return null;
  const questions = slice ? all.slice(slice.offset, slice.offset + slice.limit) : all;
  if (questions.length === 0) return null;
  return {
    mode: "library",
    title: group + (slice ? slice.suffix : ""),
    topicId: null,
    libraryGroup: group,
    paperId: null,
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
    .select("position, questions ( id, question, options, status )")
    .eq("paper_id", paperId)
    .order("position")
    .limit(1000);
  if (error || !data) return null;
  const questions = data
    .map((row) => firstOf((row as { questions: unknown }).questions))
    .filter(
      (q): q is Record<string, unknown> => q !== null && q.status === "approved",
    )
    .map((q) => ({
      id: q.id as number,
      question: q.question as string,
      options: toOptions(q.options),
    }));
  if (questions.length === 0) return null;
  return {
    mode: "paper",
    title: paper.title as string,
    topicId: null,
    libraryGroup: null,
    paperId,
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
  return rows.map((row) => ({ id: row.id, question: row.question, options: [] }));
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

export async function loadQuickMixQuiz(count = 20): Promise<QuizData | null> {
  const questions = await fetchQuestions({ topicOnly: true });
  if (!questions) return null;
  return {
    mode: "quick_mix",
    title: "Quick Mix",
    topicId: null,
    libraryGroup: null,
    paperId: null,
    questions: shuffled(questions).slice(0, count),
  };
}

export async function loadNotebookQuiz(userId: string): Promise<QuizData | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("mistakes")
    .select("question_id, questions ( id, question, options )")
    .eq("user_id", userId)
    .eq("resolved", false)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (error || !data) return null;
  const rows = data
    .map((row) => firstOf((row as { questions: unknown }).questions))
    .filter((q): q is Record<string, unknown> => q !== null)
    .map((q) => q as unknown as QuestionRow);
  const questions = dedupeByText(rows).map((row) => ({
    id: row.id,
    question: row.question,
    options: toOptions(row.options),
  }));
  return {
    mode: "notebook",
    title: "Mistake Notebook",
    topicId: null,
    libraryGroup: null,
    paperId: null,
    questions,
  };
}
