// Pure provenance logic — no database, no server imports — so the rule
// that must never be wrong (which real exams a question has appeared in)
// can be unit-tested. Used by provenance.ts (the server read helper).
//
// The honesty rules (Rif's provenance feature, approved 2026-12-10):
//  - Provenance is the set of REAL past papers a question appeared in.
//    Mock/model-test papers never count as a source.
//  - The same question may live in the bank as several rows (harvested
//    once per paper). Two rows are the same question ONLY when the stem
//    text AND the options match exactly as stored — and, for figure
//    questions, the stem image must match too. Matching on the bare stem
//    is a known false-positive trap: generic figure stems ("look at the
//    figure…") recur across papers with entirely different figures.
//  - The common count is the number of DISTINCT real papers across the
//    whole matched cluster. Strictness may undercount (e.g. a paper that
//    printed the same options in a different order is not matched); it
//    must never overcount.

export type ProvenanceQuestionLike = {
  id: number;
  question: string;
  // Options already normalized to plain strings (see toOptions).
  options: string[];
  imageUrl: string | null;
};

export type PaperLinkLike = {
  questionId: number;
  paperTitle: string;
  paperSlug: string;
};

export type QuestionProvenance = {
  // Distinct real paper titles, in the order the links were supplied
  // (the server helper supplies them in paper-id order).
  papers: string[];
  // papers.length, named for the «N বার কমন» badge.
  commonCount: number;
};

// Mock papers are assembled from the bank itself, so counting them would
// manufacture provenance out of thin air. Their slugs carry "mock"
// (e.g. petrobangla-am-admin-mock-1).
export function isMockPaperSlug(slug: string): boolean {
  return slug.toLowerCase().includes("mock");
}

// The identity of a question for provenance matching: stem + options
// exactly as stored + the figure, when there is one. A null image and a
// present image never match, which is exactly the figure rule.
export function provenanceKey(row: ProvenanceQuestionLike): string {
  return JSON.stringify([row.question, row.options, row.imageUrl ?? null]);
}

// For every question row supplied, the real papers its cluster (itself +
// exact twins) appeared in. Rows with no real-paper appearance are absent
// from the result — callers render no badge row for them at all.
export function computeProvenance(
  rows: ProvenanceQuestionLike[],
  links: PaperLinkLike[],
): Map<number, QuestionProvenance> {
  const keyById = new Map<number, string>();
  for (const row of rows) keyById.set(row.id, provenanceKey(row));

  const papersByKey = new Map<string, string[]>();
  const seenByKey = new Map<string, Set<string>>();
  for (const link of links) {
    if (isMockPaperSlug(link.paperSlug)) continue;
    const key = keyById.get(link.questionId);
    if (key === undefined) continue;
    const seen = seenByKey.get(key) ?? new Set<string>();
    if (seen.has(link.paperTitle)) continue;
    seen.add(link.paperTitle);
    seenByKey.set(key, seen);
    const papers = papersByKey.get(key) ?? [];
    papers.push(link.paperTitle);
    papersByKey.set(key, papers);
  }

  const result = new Map<number, QuestionProvenance>();
  for (const row of rows) {
    const papers = papersByKey.get(keyById.get(row.id) as string);
    if (!papers || papers.length === 0) continue;
    result.set(row.id, { papers, commonCount: papers.length });
  }
  return result;
}
