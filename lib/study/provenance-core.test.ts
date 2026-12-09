import { describe, expect, it } from "vitest";
import {
  computeProvenance,
  isMockPaperSlug,
  provenanceKey,
  type PaperLinkLike,
  type ProvenanceQuestionLike,
} from "./provenance-core";

const q = (
  id: number,
  extra: Partial<ProvenanceQuestionLike> = {},
): ProvenanceQuestionLike => ({
  id,
  question: `Question ${id}`,
  options: ["a", "b", "c", "d"],
  imageUrl: null,
  ...extra,
});

const link = (questionId: number, paperTitle: string, paperSlug = "real-paper"): PaperLinkLike => ({
  questionId,
  paperTitle,
  paperSlug,
});

describe("isMockPaperSlug", () => {
  it("flags mock slugs and only those", () => {
    expect(isMockPaperSlug("petrobangla-am-admin-mock-1")).toBe(true);
    expect(isMockPaperSlug("petrobangla-am-finance-mock-1")).toBe(true);
    expect(isMockPaperSlug("bcs-47")).toBe(false);
    expect(isMockPaperSlug("bgdcl-am-accounts-2024")).toBe(false);
  });
});

describe("provenanceKey", () => {
  it("differs when the options differ or their stored order differs", () => {
    const base = q(1);
    expect(provenanceKey(base)).not.toBe(provenanceKey(q(1, { options: ["a", "b", "c", "e"] })));
    expect(provenanceKey(base)).not.toBe(provenanceKey(q(1, { options: ["b", "a", "c", "d"] })));
  });
  it("differs when the figure differs, or only one row has a figure", () => {
    const withFigure = q(1, { imageUrl: "https://example.com/f1.png" });
    expect(provenanceKey(withFigure)).not.toBe(
      provenanceKey(q(1, { imageUrl: "https://example.com/f2.png" })),
    );
    expect(provenanceKey(withFigure)).not.toBe(provenanceKey(q(1)));
  });
});

describe("computeProvenance", () => {
  it("counts a single row linked into two real papers twice", () => {
    const result = computeProvenance(
      [q(1)],
      [link(1, "Paper A"), link(1, "Paper B")],
    );
    expect(result.get(1)).toEqual({ papers: ["Paper A", "Paper B"], commonCount: 2 });
  });

  it("merges twin rows: same stem and options, harvested per paper", () => {
    const twins = [
      { ...q(1), question: "Same stem", options: ["x", "y"] },
      { ...q(2), question: "Same stem", options: ["x", "y"] },
    ];
    const result = computeProvenance(twins, [link(1, "Paper A"), link(2, "Paper B")]);
    expect(result.get(1)?.commonCount).toBe(2);
    expect(result.get(2)?.commonCount).toBe(2);
    expect(result.get(1)?.papers).toEqual(["Paper A", "Paper B"]);
  });

  it("does NOT merge rows that share a stem but not the options", () => {
    const rows = [
      { ...q(1), question: "Same stem", options: ["x", "y"] },
      { ...q(2), question: "Same stem", options: ["x", "z"] },
    ];
    const result = computeProvenance(rows, [link(1, "Paper A"), link(2, "Paper B")]);
    expect(result.get(1)).toEqual({ papers: ["Paper A"], commonCount: 1 });
    expect(result.get(2)).toEqual({ papers: ["Paper B"], commonCount: 1 });
  });

  it("does NOT merge figure rows with different images (generic-stem trap)", () => {
    const rows = [
      { ...q(1), question: "Look at the figure", imageUrl: "https://example.com/f1.png" },
      { ...q(2), question: "Look at the figure", imageUrl: "https://example.com/f2.png" },
    ];
    const result = computeProvenance(rows, [link(1, "Paper A"), link(2, "Paper B")]);
    expect(result.get(1)?.commonCount).toBe(1);
    expect(result.get(2)?.commonCount).toBe(1);
  });

  it("merges figure rows when stem, options and image all match", () => {
    const rows = [
      { ...q(1), question: "Look at the figure", imageUrl: "https://example.com/f1.png" },
      { ...q(2), question: "Look at the figure", imageUrl: "https://example.com/f1.png" },
    ];
    const result = computeProvenance(rows, [link(1, "Paper A"), link(2, "Paper B")]);
    expect(result.get(1)?.commonCount).toBe(2);
    expect(result.get(2)?.commonCount).toBe(2);
  });

  it("excludes mock papers: a question only in a mock has no provenance", () => {
    const result = computeProvenance(
      [q(1)],
      [link(1, "Model Test", "petrobangla-am-admin-mock-1")],
    );
    expect(result.has(1)).toBe(false);
  });

  it("counts only the real paper when a question sits in a mock and a real paper", () => {
    const result = computeProvenance(
      [q(1)],
      [link(1, "Model Test", "petrobangla-am-admin-mock-1"), link(1, "Paper A")],
    );
    expect(result.get(1)).toEqual({ papers: ["Paper A"], commonCount: 1 });
  });

  it("counts a paper once even when two twin rows are both linked into it", () => {
    const twins = [
      { ...q(1), question: "Same stem", options: ["x", "y"] },
      { ...q(2), question: "Same stem", options: ["x", "y"] },
    ];
    const result = computeProvenance(twins, [link(1, "Paper A"), link(2, "Paper A")]);
    expect(result.get(1)).toEqual({ papers: ["Paper A"], commonCount: 1 });
  });

  it("leaves questions with no paper appearance out of the map entirely", () => {
    const result = computeProvenance([q(1), q(2)], [link(2, "Paper A")]);
    expect(result.has(1)).toBe(false);
    expect(result.get(2)?.commonCount).toBe(1);
  });

  it("ignores links for rows that were not supplied", () => {
    const result = computeProvenance([q(1)], [link(99, "Paper A")]);
    expect(result.size).toBe(0);
  });
});
