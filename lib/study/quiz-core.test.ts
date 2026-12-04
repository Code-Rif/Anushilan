import { describe, expect, it } from "vitest";
import { chunkIds, gradeAttempt, toOptions, type QuestionRowLike } from "./quiz-core";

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

describe("chunkIds (the ≤25 set rule)", () => {
  const ids = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  it("returns no sets for an empty topic", () => {
    expect(chunkIds([], 25)).toEqual([]);
  });

  it("keeps exactly 25 in one set", () => {
    const sets = chunkIds(ids(25), 25);
    expect(sets).toHaveLength(1);
    expect(sets[0]).toEqual({ offset: 0, ids: ids(25) });
  });

  it("splits 26 into 25 + 1 with the right offset", () => {
    const sets = chunkIds(ids(26), 25);
    expect(sets.map((s) => s.ids.length)).toEqual([25, 1]);
    expect(sets[1].offset).toBe(25);
    expect(sets[1].ids).toEqual([26]);
  });

  it("splits 78 (the বাক্য topic) into 25 + 25 + 25 + 3", () => {
    const sets = chunkIds(ids(78), 25);
    expect(sets.map((s) => s.ids.length)).toEqual([25, 25, 25, 3]);
    expect(sets.map((s) => s.offset)).toEqual([0, 25, 50, 75]);
    expect(sets.flatMap((s) => s.ids)).toEqual(ids(78));
  });

  it("never produces a set larger than the size, for any count", () => {
    for (const n of [1, 24, 25, 26, 49, 50, 51, 100, 354]) {
      for (const set of chunkIds(ids(n), 25)) {
        expect(set.ids.length).toBeLessThanOrEqual(25);
      }
    }
  });
});
