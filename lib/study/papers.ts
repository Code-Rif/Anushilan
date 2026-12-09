import "server-only";
import { createAuthClient } from "@/lib/supabase/server";
import { getAttemptedQuestionIds } from "./data";

// Read models for the previous-year papers archive (/papers). A paper's
// questions join the shared bank as 'pending' and only become visible as
// they are approved, so sittable counts here are computed from APPROVED
// links only — the archive never promises questions a student cannot yet
// sit. Pending links are counted too, but only to tell whether review is
// still in progress (a paper with nothing pending is final, even when
// some of its questions were rejected along the way).
// All reads degrade to null/empty when the papers tables are not there yet
// (migration 0002 not run), matching the enrollments pattern.

export type PaperExamType = "bcs" | "bank" | "govt";

export type PaperSummary = {
  id: number;
  slug: string;
  title: string;
  examType: PaperExamType;
  // The paper's full size as sat in the real exam (papers.question_count).
  questionCount: number;
  // Linked questions whose status is 'approved' — what a student can
  // actually sit today.
  approvedCount: number;
  // Linked questions still 'pending' review. A paper is only "partial"
  // while this is above zero: once nothing is pending, the approved set
  // is the paper's final form (the rest were rejected as defective).
  pendingCount: number;
  durationMinutes: number;
};

export type PaperDetail = PaperSummary & {
  // Approved question ids in exam (position) order.
  approvedIds: number[];
  // Of those, the ones the signed-in user has answered in some attempt.
  // Null when signed out (or when attempt history cannot be read).
  attemptedIds: number[] | null;
};

type PaperRow = {
  id: number;
  slug: string;
  title: string;
  exam_type: PaperExamType;
  question_count: number;
  duration_minutes: number;
};

async function readClient() {
  return createAuthClient({ readOnly: true });
}

function toSummary(row: PaperRow, approvedCount: number, pendingCount: number): PaperSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    examType: row.exam_type,
    questionCount: row.question_count,
    approvedCount,
    pendingCount,
    durationMinutes: row.duration_minutes,
  };
}

// Approved question ids of one paper, in position order, plus how many
// linked questions are still pending review.
async function paperQuestionStats(
  client: NonNullable<Awaited<ReturnType<typeof readClient>>>,
  paperId: number,
): Promise<{ approvedIds: number[]; pendingCount: number } | null> {
  const { data, error } = await client
    .from("paper_questions")
    .select("position, question_id, questions ( status )")
    .eq("paper_id", paperId)
    .order("position")
    .limit(1000);
  if (error || !data) return null;
  const approvedIds: number[] = [];
  let pendingCount = 0;
  for (const row of data) {
    const q = (row as { questions: unknown }).questions;
    const status = Array.isArray(q)
      ? (q[0] as { status?: string } | undefined)?.status
      : (q as { status?: string } | null)?.status;
    if (status === "approved") {
      approvedIds.push((row as { question_id: number }).question_id);
    } else if (status === "pending") {
      pendingCount += 1;
    }
  }
  return { approvedIds, pendingCount };
}

export async function getPapers(): Promise<PaperSummary[] | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("papers")
    .select("id, slug, title, exam_type, question_count, duration_minutes")
    .order("id");
  if (error || !data) return null;
  const papers = data as PaperRow[];
  const summaries = await Promise.all(
    papers.map(async (paper) => {
      const stats = await paperQuestionStats(client, paper.id);
      return toSummary(paper, stats?.approvedIds.length ?? 0, stats?.pendingCount ?? 0);
    }),
  );
  return summaries;
}

export async function getPaperBySlug(
  slug: string,
  userId: string | null,
): Promise<PaperDetail | null> {
  const client = await readClient();
  if (!client) return null;
  const { data, error } = await client
    .from("papers")
    .select("id, slug, title, exam_type, question_count, duration_minutes")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  const paper = data as PaperRow;
  const stats = await paperQuestionStats(client, paper.id);
  const approvedIds = stats?.approvedIds ?? [];

  let attemptedIds: number[] | null = null;
  if (userId) {
    const attempted = await getAttemptedQuestionIds(userId);
    if (attempted) {
      attemptedIds = approvedIds.filter((id) => attempted.has(id));
    }
  }

  return {
    ...toSummary(paper, approvedIds.length, stats?.pendingCount ?? 0),
    approvedIds,
    attemptedIds,
  };
}
