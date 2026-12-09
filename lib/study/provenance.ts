import "server-only";
import { createAuthClient } from "@/lib/supabase/server";
import { toOptions } from "./quiz-core";
import {
  computeProvenance,
  type PaperLinkLike,
  type ProvenanceQuestionLike,
} from "./provenance-core";

// Server read helper for the provenance badges (approved mockup,
// 2026-12-10): for the questions of one quiz or notebook load, which real
// past papers each question appeared in. The matching/counting rules live
// in provenance-core.ts; this module only fetches, in a few round trips:
//   1. the requested question rows (stem, options, figure, topic),
//   2. every paper-linked question row in the bank, with its paper link —
//      these are the only possible twins that matter, since a twin row
//      contributes provenance only through a paper it appears in,
//   3. topic names, plus a guarded topic→subject lookup (migration 0005).
// Fetching twins by stem text instead would blow the PostgREST URL limit
// on long Bangla stems (a 200-question paper silently lost its badges
// that way in testing); the paper-linked set is bounded (~1.7k rows).

export type QuestionBadge = {
  topicName: string | null;
  // Subject slug (topics.subject) or null when the topic has none.
  subjectSlug: string | null;
  papers: string[];
  commonCount: number;
};

type QuestionRow = {
  id: number;
  topic_id: number | null;
  question: string;
  options: unknown;
  image_url: string | null;
};

const QUESTION_COLUMNS = "id, topic_id, question, options, image_url";

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

// Embedded one-to-one joins come back typed as arrays without generated
// database types; at runtime they are single objects. Normalize both.
function firstOf(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) return (value[0] as Record<string, unknown>) ?? null;
  if (value && typeof value === "object") return value as Record<string, unknown>;
  return null;
}

// Badges keyed by question id. A question with no real-paper appearance
// is simply absent from the map — callers render no badge row for it, so
// written questions stay badgeless by construction.
export async function getQuestionBadges(
  questionIds: number[],
): Promise<Map<number, QuestionBadge>> {
  const badges = new Map<number, QuestionBadge>();
  const ids = [...new Set(questionIds)];
  if (ids.length === 0) return badges;
  const client = await createAuthClient({ readOnly: true });
  if (!client) return badges;

  // 1. The requested rows.
  const targets: QuestionRow[] = [];
  for (const batch of chunks(ids, 500)) {
    const { data, error } = await client
      .from("questions")
      .select(QUESTION_COLUMNS)
      .in("id", batch);
    if (error || !data) return badges;
    targets.push(...(data as QuestionRow[]));
  }
  if (targets.length === 0) return badges;

  // 2. Every paper-linked row + its link, paged through in paper order
  //    (PostgREST caps one response at 1000 rows). Mock papers ride along
  //    here and are excluded by the pure core, by slug.
  const rowById = new Map<number, QuestionRow>();
  for (const row of targets) rowById.set(row.id, row);
  const links: PaperLinkLike[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client
      .from("paper_questions")
      .select("question_id, papers ( title, slug ), questions ( id, topic_id, question, options, image_url )")
      .order("paper_id")
      .order("position")
      .range(offset, offset + 999);
    if (error || !data) return badges;
    const page = data as { question_id: number; papers: unknown; questions: unknown }[];
    for (const entry of page) {
      const paper = firstOf(entry.papers) as { title: string; slug: string } | null;
      const question = firstOf(entry.questions) as unknown as QuestionRow | null;
      if (!paper || !question) continue;
      links.push({ questionId: entry.question_id, paperTitle: paper.title, paperSlug: paper.slug });
      if (!rowById.has(question.id)) rowById.set(question.id, question);
    }
    if (page.length < 1000) break;
  }

  const provenance = computeProvenance(
    [...rowById.values()].map(
      (row): ProvenanceQuestionLike => ({
        id: row.id,
        question: row.question,
        options: toOptions(row.options),
        imageUrl: row.image_url ?? null,
      }),
    ),
    links,
  );
  const badgedTargets = targets.filter((row) => provenance.has(row.id));
  if (badgedTargets.length === 0) return badges;

  // 3. Topic names for the badged questions, plus the guarded subject
  //    lookup (before migration 0005 the topics table has no subject
  //    column; the badges then simply carry no subject pill).
  const topicIds = [
    ...new Set(badgedTargets.map((row) => row.topic_id).filter((id) => id !== null)),
  ] as number[];
  const topicNames = new Map<number, string>();
  const topicSubjects = new Map<number, string>();
  if (topicIds.length > 0) {
    const { data: topicRows } = await client.from("topics").select("id, name").in("id", topicIds);
    for (const row of (topicRows ?? []) as { id: number; name: string }[]) {
      topicNames.set(row.id, row.name);
    }
    const { data: subjectRows } = await client.from("topics").select("id, subject").in("id", topicIds);
    for (const row of (subjectRows ?? []) as { id: number; subject: string | null }[]) {
      if (row.subject) topicSubjects.set(row.id, row.subject);
    }
  }

  for (const row of badgedTargets) {
    const entry = provenance.get(row.id);
    if (!entry) continue;
    badges.set(row.id, {
      topicName: row.topic_id !== null ? (topicNames.get(row.topic_id) ?? null) : null,
      subjectSlug: row.topic_id !== null ? (topicSubjects.get(row.topic_id) ?? null) : null,
      papers: entry.papers,
      commonCount: entry.commonCount,
    });
  }
  return badges;
}
