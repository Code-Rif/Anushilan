import { describe, expect, it } from "vitest";
import {
  PAGE_SIZE,
  TOPIC_FOCUS_MIN_ANSWERS,
  chunkIds,
  gradeAttempt,
  pageCount,
  pageOf,
  pageRange,
  questionStatus,
  statusCounts,
  toOptions,
  topicFocus,
  type QuestionRowLike,
  type TopicAnswerLike,
} from "./quiz-core";

const row = (id: number, correct_index: number, extra: Partial<QuestionRowLike> = {}): QuestionRowLike => ({
  id,
  question: `Question ${id}`,
  options: ["a", "b", "c", "d"],
  correct_index,
  explanation: `Explanation ${id}`,
  ...extra,
});

describe("toOptions", () => {
  it("keeps only string entries", () => {
    expect(toOptions(["a", 1, null, "b"])).toEqual(["a", "b"]);
  });
  it("returns [] for non-arrays", () => {
    expect(toOptions(null)).toEqual([]);
    expect(toOptions("nope")).toEqual([]);
    expect(toOptions(undefined)).toEqual([]);
  });
});

describe("gradeAttempt", () => {
  const rows = [row(1, 0), row(2, 2), row(3, 1)];

  it("counts correct answers", () => {
    const { correct, total } = gradeAttempt(rows, [
      { questionId: 1, selected: 0 },
      { questionId: 2, selected: 2 },
      { questionId: 3, selected: 0 },
    ]);
    expect(correct).toBe(2);
    expect(total).toBe(3);
  });

  it("never marks a skipped question (null) correct", () => {
    const { review, correct } = gradeAttempt(rows, [{ questionId: 1, selected: null }]);
    expect(correct).toBe(0);
    expect(review[0].isCorrect).toBe(false);
    expect(review[0].selected).toBe(null);
  });

  it("skips answers whose question row is missing", () => {
    const { review, total } = gradeAttempt(rows, [
      { questionId: 999, selected: 0 },
      { questionId: 1, selected: 0 },
    ]);
    expect(total).toBe(1);
    expect(review[0].questionId).toBe(1);
  });

  it("preserves submission order and passes the explanation through", () => {
    const { review } = gradeAttempt(rows, [
      { questionId: 3, selected: 1 },
      { questionId: 1, selected: 1 },
    ]);
    expect(review.map((r) => r.questionId)).toEqual([3, 1]);
    expect(review[0].explanation).toBe("Explanation 3");
    expect(review[0].correctIndex).toBe(1);
  });

  it("sanitizes non-string options from the database", () => {
    const { review } = gradeAttempt([row(1, 0, { options: ["a", 5, "c"] })], [
      { questionId: 1, selected: 0 },
    ]);
    expect(review[0].options).toEqual(["a", "c"]);
  });

  it("handles an empty submission", () => {
    expect(gradeAttempt(rows, [])).toEqual({ review: [], correct: 0, total: 0 });
  });
});

describe("chunkIds (the ≤30 set rule)", () => {
  const ids = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  it("returns no sets for an empty topic", () => {
    expect(chunkIds([], 25)).toEqual([]);
  });

  it("keeps exactly 30 in one set", () => {
    const sets = chunkIds(ids(30), 30);
    expect(sets).toHaveLength(1);
    expect(sets[0]).toEqual({ offset: 0, ids: ids(30) });
  });

  it("splits 31 into 30 + 1 with the right offset", () => {
    const sets = chunkIds(ids(31), 30);
    expect(sets.map((s) => s.ids.length)).toEqual([30, 1]);
    expect(sets[1].offset).toBe(30);
    expect(sets[1].ids).toEqual([31]);
  });

  it("splits 78 (the বাক্য topic) into 30 + 30 + 18", () => {
    const sets = chunkIds(ids(78), 30);
    expect(sets.map((s) => s.ids.length)).toEqual([30, 30, 18]);
    expect(sets.map((s) => s.offset)).toEqual([0, 30, 60]);
    expect(sets.flatMap((s) => s.ids)).toEqual(ids(78));
  });

  it("never produces a set larger than the size, for any count", () => {
    for (const n of [1, 29, 30, 31, 59, 60, 61, 100, 354]) {
      for (const set of chunkIds(ids(n), 30)) {
        expect(set.ids.length).toBeLessThanOrEqual(30);
      }
    }
  });
});

describe("pagination (10 questions per page)", () => {
  it("fixes the page size at 10", () => {
    expect(PAGE_SIZE).toBe(10);
  });

  it("counts pages, rounding up", () => {
    expect(pageCount(0)).toBe(0);
    expect(pageCount(1)).toBe(1);
    expect(pageCount(10)).toBe(1);
    expect(pageCount(11)).toBe(2);
    expect(pageCount(25)).toBe(3);
    expect(pageCount(30)).toBe(3);
    expect(pageCount(200)).toBe(20);
  });

  it("maps a question index to its page", () => {
    expect(pageOf(0)).toBe(0);
    expect(pageOf(9)).toBe(0);
    expect(pageOf(10)).toBe(1);
    expect(pageOf(24)).toBe(2);
  });

  it("gives full ranges for full pages", () => {
    expect(pageRange(0, 30)).toEqual([0, 10]);
    expect(pageRange(1, 30)).toEqual([10, 20]);
    expect(pageRange(2, 30)).toEqual([20, 30]);
  });

  it("splits 25 into 10 / 10 / 5 — the last page holds the remainder", () => {
    expect(pageRange(0, 25)).toEqual([0, 10]);
    expect(pageRange(1, 25)).toEqual([10, 20]);
    expect(pageRange(2, 25)).toEqual([20, 25]);
  });

  it("clamps an out-of-range page to the end", () => {
    expect(pageRange(9, 25)).toEqual([25, 25]);
  });
});

describe("question status (answered / seen / unseen)", () => {
  const blanks = (n: number) => Array.from({ length: n }, () => null) as (number | null)[];

  it("marks an answered question answered even when its page was never 'seen'", () => {
    const answers = blanks(25);
    answers[12] = 2;
    expect(questionStatus(12, answers, new Set())).toBe("answered");
  });

  it("marks an unanswered question on a displayed page as seen", () => {
    expect(questionStatus(4, blanks(25), new Set([0]))).toBe("seen");
    expect(questionStatus(14, blanks(25), new Set([0, 1]))).toBe("seen");
  });

  it("marks an unanswered question on an unopened page as unseen", () => {
    expect(questionStatus(14, blanks(25), new Set([0]))).toBe("unseen");
    expect(questionStatus(24, blanks(25), new Set([0, 1]))).toBe("unseen");
  });

  it("tallies the review-screen counts, flags counted independently", () => {
    const answers = blanks(25);
    answers[0] = 1;
    answers[1] = 0;
    answers[24] = 3; // answered on a page never opened via paging (map jump edge)
    const counts = statusCounts(25, answers, new Set([0, 1]), new Set([3, 24]));
    // answered: 0, 1, 24 → 3 · seen: the rest of pages 0–1 (2..19 minus 0,1) → 18
    // unseen: 20..23 → 4 · flagged: 3 and 24 → 2 (24 is both answered and flagged)
    expect(counts).toEqual({ answered: 3, seen: 18, unseen: 4, flagged: 2 });
    expect(counts.answered + counts.seen + counts.unseen).toBe(25);
  });

  it("counts a fresh quiz as page 1 seen, everything else unseen", () => {
    const counts = statusCounts(30, blanks(30), new Set([0]), new Set());
    expect(counts).toEqual({ answered: 0, seen: 10, unseen: 20, flagged: 0 });
  });
});

describe("topicFocus (weak-topic accuracy)", () => {
  // `total` answered rows for a topic, `correct` of them right. Rows are
  // flat answer records — pooling across sittings is just feeding the
  // rows of several attempts into one call.
  const answers = (topicId: number, total: number, correct: number): TopicAnswerLike[] => [
    ...Array.from({ length: correct }, () => ({ topicId, selected: 0, isCorrect: true })),
    ...Array.from({ length: total - correct }, () => ({ topicId, selected: 1, isCorrect: false })),
  ];

  it("fixes the percentage threshold at 10 answered", () => {
    expect(TOPIC_FOCUS_MIN_ANSWERS).toBe(10);
  });

  it("pools answers across sittings into one per-topic percentage", () => {
    const focus = topicFocus([...answers(1, 6, 3), ...answers(1, 6, 3), ...answers(2, 10, 9)]);
    expect(focus.ranked).toEqual([
      { topicId: 1, answered: 12, correct: 6, percent: 50 },
      { topicId: 2, answered: 10, correct: 9, percent: 90 },
    ]);
    expect(focus.learning).toEqual([]);
  });

  it("excludes skipped answers entirely — neither answered nor correct", () => {
    const focus = topicFocus([
      ...answers(1, 10, 5),
      { topicId: 1, selected: null, isCorrect: false },
      // Defensive: a skipped row must never count even if a stray
      // is_correct flag says otherwise.
      { topicId: 1, selected: null, isCorrect: true },
      { topicId: 2, selected: null, isCorrect: false },
    ]);
    expect(focus.ranked).toEqual([{ topicId: 1, answered: 10, correct: 5, percent: 50 }]);
    expect(focus.learning).toEqual([]);
  });

  it("ignores answers whose question has no topic (library questions)", () => {
    const focus = topicFocus([
      { topicId: null, selected: 0, isCorrect: true },
      ...answers(3, 10, 10),
    ]);
    expect(focus.ranked).toEqual([{ topicId: 3, answered: 10, correct: 10, percent: 100 }]);
  });

  it("shows no percentage below 10 answered — the topic lands in the learning list", () => {
    const focus = topicFocus([...answers(1, 9, 0), ...answers(2, 10, 10)]);
    expect(focus.learning).toEqual([{ topicId: 1, answered: 9, correct: 0, percent: null }]);
    expect(focus.ranked.map((entry) => entry.topicId)).toEqual([2]);
    expect(focus.spotlight.map((entry) => entry.topicId)).toEqual([2]);
  });

  it("counts exactly 10 answered as enough for a percentage", () => {
    const focus = topicFocus(answers(1, 10, 1));
    expect(focus.ranked).toEqual([{ topicId: 1, answered: 10, correct: 1, percent: 10 }]);
    expect(focus.learning).toEqual([]);
  });

  it("ranks weakest first and spotlights at most the three weakest", () => {
    const focus = topicFocus([
      ...answers(1, 10, 8), // 80%
      ...answers(2, 10, 3), // 30%
      ...answers(3, 10, 5), // 50%
      ...answers(4, 10, 1), // 10%
    ]);
    expect(focus.ranked.map((entry) => entry.topicId)).toEqual([4, 2, 3, 1]);
    expect(focus.spotlight.map((entry) => entry.topicId)).toEqual([4, 2, 3]);
  });

  it("breaks percentage ties by more answered first, then topic id", () => {
    const focus = topicFocus([...answers(5, 20, 10), ...answers(6, 10, 5), ...answers(7, 20, 10)]);
    expect(focus.ranked.map((entry) => entry.topicId)).toEqual([5, 7, 6]);
  });

  it("rounds the pooled percentage", () => {
    const focus = topicFocus(answers(1, 12, 4));
    expect(focus.ranked[0].percent).toBe(33);
  });

  it("orders the learning list by most answered first", () => {
    const focus = topicFocus([...answers(1, 3, 1), ...answers(2, 7, 2), ...answers(3, 5, 5)]);
    expect(focus.learning.map((entry) => entry.topicId)).toEqual([2, 3, 1]);
    expect(focus.learning.every((entry) => entry.percent === null)).toBe(true);
  });

  it("returns empty lists when there is nothing to count", () => {
    expect(topicFocus([])).toEqual({ spotlight: [], ranked: [], learning: [] });
  });
});

describe("five-option questions (IBA/Petrobangla papers)", () => {
  const fiveRow = row(9, 4, { options: ["a", "b", "c", "d", "কোনোটিই নয়"] });

  it("toOptions keeps all five options", () => {
    expect(toOptions(["a", "b", "c", "d", "e"])).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("grades a 5th-option answer correct when it is the key", () => {
    const { review, correct, total } = gradeAttempt([fiveRow], [{ questionId: 9, selected: 4 }]);
    expect(total).toBe(1);
    expect(correct).toBe(1);
    expect(review[0].isCorrect).toBe(true);
    expect(review[0].options).toHaveLength(5);
  });

  it("grades a 5th-option answer incorrect when the key is elsewhere", () => {
    const other = row(10, 1, { options: ["a", "b", "c", "d", "e"] });
    const { correct } = gradeAttempt([other], [{ questionId: 10, selected: 4 }]);
    expect(correct).toBe(0);
  });
});
