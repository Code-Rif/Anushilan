import "server-only";
import type { QuestionRow } from "./data-shared";
import { readClient } from "./data-shared";

// Practice index read models. Split out of data.ts (2026-12-06 refactor);
// data.ts re-exports this module's API.

export type TopicSummary = { id: number; name: string; count: number };
export type LibrarySummary = { group: string; slug: string; count: number };

export const libraryGroups = [
  { group: "Video 1", slug: "video-1" },
  { group: "Video 2", slug: "video-2" },
] as const;

export function libraryGroupForSlug(slug: string): string | null {
  return libraryGroups.find((entry) => entry.slug === slug)?.group ?? null;
}

// The BCS Bangla set: topics whose names are in Bangla script, plus the one
// Latin-named Bangla lecture ("Lecture 2").
function isBanglaTopicName(name: string) {
  return /[\u0980-\u09FF]/.test(name) || name === "Lecture 2";
}

export async function getPracticeIndex(): Promise<{
  topics: TopicSummary[];
  library: LibrarySummary[];
  totalQuestions: number;
  banglaQuestions: number;
} | null> {
  const client = await readClient();
  if (!client) return null;
  const [topicsResult, questionsResult] = await Promise.all([
    client.from("topics").select("id, name, sort_order").order("sort_order"),
    client.from("questions").select("id, topic_id, library_group, question").eq("status", "approved").limit(2000),
  ]);
  if (topicsResult.error || questionsResult.error || !topicsResult.data) return null;

  const banglaTopicIds = new Set(
    topicsResult.data
      .filter((topic) => isBanglaTopicName(topic.name as string))
      .map((topic) => topic.id as number),
  );
  const rows = (questionsResult.data ?? []) as QuestionRow[];
  const topicCounts = new Map<number, Set<string>>();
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
  return {
    topics,
    library,
    totalQuestions: allTexts.size,
    banglaQuestions: banglaTexts.size,
  };
}
