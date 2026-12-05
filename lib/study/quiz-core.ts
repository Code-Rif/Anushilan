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
};

export type GradedItem = {
  questionId: number;
  question: string;
  options: string[];
  selected: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string | null;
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
    });
  }
  const correct = review.filter((item) => item.isCorrect).length;
  return { review, correct, total: review.length };
}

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
