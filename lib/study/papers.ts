import "server-only";
import { createAuthClient } from "@/lib/supabase/server";
import { getAttemptedQuestionIds } from "./data";

// Read models for the previous-year papers archive (/papers). A paper's
// questions join the shared bank as 'pending' and only become visible as
// Rif approves them, so every count here is computed from APPROVED links
// only — the archive never promises questions a student cannot yet sit.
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

function toSummary(row: PaperRow, approvedCount: number): PaperSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    examType: row.exam_type,
    questionCount: row.question_count,
    approvedCount,
    durationMinutes: row.duration_minutes,
  };
}

// Approved question ids of one paper, in position order.
async function approvedQuestionIds(
  client: NonNullable<Awaited<ReturnType<typeof readClient>>>,
  paperId: number,
): Promise<number[] | null> {
  const { data, error } = await client
    .from("paper_questions")
    .select("position, question_id, questions ( status )")
    .eq("paper_id", paperId)
    .order("position")
    .limit(1000);
  if (error || !data) return null;
  return data
    .filter((row) => {
      const q = (row as { questions: unknown }).questions;
      const status = Array.isArray(q)
        ? (q[0] as { status?: string } | undefined)?.status
        : (q as { status?: string } | null)?.status;
      return status === "approved";
    })
    .map((row) => (row as { question_id: number }).question_id);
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
      const ids = await approvedQuestionIds(client, paper.id);
      return toSummary(paper, ids?.length ?? 0);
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
  const approvedIds = (await approvedQuestionIds(client, paper.id)) ?? [];

  let attemptedIds: number[] | null = null;
  if (userId) {
    const attempted = await getAttemptedQuestionIds(userId);
    if (attempted) {
      attemptedIds = approvedIds.filter((id) => attempted.has(id));
    }
  }

  return {
    ...toSummary(paper, approvedIds.length),
    approvedIds,
    attemptedIds,
  };
}
