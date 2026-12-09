// Pure quiz logic — no database, no server imports — so the two rules that
// must never be wrong (grading and the ≤30 set rule) can be unit-tested.
// Used by actions.ts (grading) and data.ts (set building).

export type SubmittedAnswerLike = { questionId: number; selected: number | null };

export type QuestionRowLike = {
  id: number;
  question: string;
  options: unknown;
  correct_index: number;
  explanation: string | null;
  // Stem figure URL (null/absent = no figure) and, when true, a flag that
  // each entry of `options` is an image URL rather than text. Display-only:
  // grading never looks at either field.
  image_url?: string | null;
  options_are_images?: boolean;
};

export type GradedItem = {
  questionId: number;
  question: string;
  options: string[];
  selected: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string | null;
  imageUrl: string | null;
  optionsAreImages: boolean;
};

export function toOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

// Grade submitted answers against the question rows fetched from the DB.
// Answers are graded in submission order; an answer whose question row is
// missing (deleted or never existed) is skipped, exactly as the original
// inline loop in submitAttempt behaved. A skipped question (selected null)
// is never correct.
export function gradeAttempt(
  rows: QuestionRowLike[],
  answers: SubmittedAnswerLike[],
): { review: GradedItem[]; correct: number; total: number } {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const review: GradedItem[] = [];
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
      imageUrl: row.image_url ?? null,
      optionsAreImages: row.options_are_images ?? false,
    });
  }
  const correct = review.filter((item) => item.isCorrect).length;
  return { review, correct, total: review.length };
}

// The one set size for topic and library quizzes — Rif's rule (2026-12-04,
// revised 2026-12-05): no set may contain more than 30 questions. It lives
// here, in the pure module, so every consumer — server set builders, quiz
// pages and the client practice screen — reads the same constant and the
// counts can never drift apart again. (Full exam papers and standalone
// sets that arrive whole are exempt — see data.ts loadPaperQuiz.)
export const SET_SIZE = 30;

// Split question ids into consecutive sets of at most `size`, each with the
// offset it starts at. This is Rif's ≤30 rule (2026-12-05) as a pure
// function: no set may ever exceed the size.
export function chunkIds(ids: number[], size: number): { offset: number; ids: number[] }[] {
  const sets: { offset: number; ids: number[] }[] = [];
  for (let offset = 0; offset < ids.length; offset += size) {
    sets.push({ offset, ids: ids.slice(offset, offset + size) });
  }
  return sets;
}

// ---- Paginated runner (mockup v2, approved by Rif 2026-12-06) ----
// The runner shows PAGE_SIZE questions per page and tracks, per question,
// whether it has been answered, seen (its page was displayed) but left
// unanswered, or never seen — the three states of the question map and the
// pre-submit review screen.

export const PAGE_SIZE = 10;

// Number of pages needed for `total` questions.
export function pageCount(total: number, size: number = PAGE_SIZE): number {
  if (total <= 0) return 0;
  return Math.ceil(total / size);
}

// Zero-based page a question index falls on.
export function pageOf(index: number, size: number = PAGE_SIZE): number {
  return Math.floor(index / size);
}

// Half-open [start, end) range of question indices shown on `page`;
// the last page holds the remainder.
export function pageRange(page: number, total: number, size: number = PAGE_SIZE): [number, number] {
  const start = Math.min(Math.max(page, 0) * size, total);
  const end = Math.min(start + size, total);
  return [start, end];
}

export type QuestionStatus = "answered" | "seen" | "unseen";

// Status of one question. An answer always wins over "seen": a question
// answered on a page counts as answered even if the page somehow left the
// seen set. Flags are independent of status and tracked separately.
export function questionStatus(
  index: number,
  answers: readonly (number | null)[],
  seenPages: ReadonlySet<number>,
  size: number = PAGE_SIZE,
): QuestionStatus {
  if (answers[index] != null) return "answered";
  return seenPages.has(pageOf(index, size)) ? "seen" : "unseen";
}

export type StatusCounts = { answered: number; seen: number; unseen: number; flagged: number };

// Tallies for the review screen: how many questions sit in each state,
// plus how many carry a mark-for-review flag.
export function statusCounts(
  total: number,
  answers: readonly (number | null)[],
  seenPages: ReadonlySet<number>,
  flags: ReadonlySet<number>,
  size: number = PAGE_SIZE,
): StatusCounts {
  const counts: StatusCounts = { answered: 0, seen: 0, unseen: 0, flagged: 0 };
  for (let i = 0; i < total; i++) {
    counts[questionStatus(i, answers, seenPages, size)] += 1;
    if (flags.has(i)) counts.flagged += 1;
  }
  return counts;
}

// ---- Weak-topic focus (dashboard "যেখানে নজর দাও", panel verdict 2026-12-08) ----
// Pooled per-topic accuracy over ALL of a user's saved attempts: an answer
// counts toward the topic of its question, whatever mode the sitting was
// (topic, subject, library or paper — paper answers carry their questions'
// own topics). Skipped answers (selected null) are excluded entirely: they
// are neither "answered" nor "correct". A topic earns a percentage only
// once the user has answered at least TOPIC_FOCUS_MIN_ANSWERS of its
// questions; below that the dashboard shows the count alone, never a
// misleading percentage built on two or three answers.

export type TopicAnswerLike = {
  topicId: number | null;
  selected: number | null;
  isCorrect: boolean;
};

export type TopicAccuracy = {
  topicId: number;
  answered: number;
  correct: number;
  // null while the topic is below the minimum-answers threshold.
  percent: number | null;
};

export type TopicFocus = {
  // The up-to-three weakest topics that have a percentage, weakest first.
  spotlight: TopicAccuracy[];
  // Every topic with a percentage, weakest first.
  ranked: TopicAccuracy[];
  // Topics answered but still below the threshold (count only).
  learning: TopicAccuracy[];
};

export const TOPIC_FOCUS_MIN_ANSWERS = 10;

export function topicFocus(rows: TopicAnswerLike[]): TopicFocus {
  const byTopic = new Map<number, { answered: number; correct: number }>();
  for (const row of rows) {
    if (row.topicId === null || row.selected === null) continue;
    const entry = byTopic.get(row.topicId) ?? { answered: 0, correct: 0 };
    entry.answered += 1;
    if (row.isCorrect) entry.correct += 1;
    byTopic.set(row.topicId, entry);
  }
  const all: TopicAccuracy[] = [...byTopic.entries()].map(([topicId, entry]) => ({
    topicId,
    answered: entry.answered,
    correct: entry.correct,
    percent:
      entry.answered >= TOPIC_FOCUS_MIN_ANSWERS
        ? Math.round((entry.correct / entry.answered) * 100)
        : null,
  }));
  const ranked = all
    .filter((entry) => entry.percent !== null)
    .sort(
      (a, b) =>
        (a.percent as number) - (b.percent as number) ||
        b.answered - a.answered ||
        a.topicId - b.topicId,
    );
  const learning = all
    .filter((entry) => entry.percent === null)
    .sort((a, b) => b.answered - a.answered || a.topicId - b.topicId);
  return { spotlight: ranked.slice(0, 3), ranked, learning };
}
