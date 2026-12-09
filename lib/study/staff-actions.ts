"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { getMyStaffProfile, type QuestionStatus } from "./staff";

export type StaffActionResult = { ok: boolean; error?: string };

async function requireRole(roles: ("admin" | "instructor")[]) {
  const me = await getMyStaffProfile();
  if (!me || !roles.includes(me.role as "admin" | "instructor")) return null;
  const client = await createAuthClient();
  if (!client) return null;
  return { me, client };
}

type StaffContext = NonNullable<Awaited<ReturnType<typeof requireRole>>>;

// Append one row to staff_audit_log (see migration 0003). Best-effort by
// design: a logging failure must never fail the staff action itself.
async function logAudit(
  ctx: StaffContext,
  action: string,
  targetType: string,
  targetId: string | number,
  detail?: string,
) {
  try {
    await ctx.client.from("staff_audit_log").insert({
      actor_id: ctx.me.id,
      actor_email: ctx.me.email,
      action,
      target_type: targetType,
      target_id: String(targetId),
      detail: detail ?? null,
    });
  } catch {
    // Swallowed on purpose — see the comment above.
  }
}

export async function approveQuestion(id: number): Promise<StaffActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  const { error } = await ctx.client
    .from("questions")
    .update({ status: "approved" })
    .eq("id", id)
    .eq("status", "pending");
  if (error) return { ok: false, error: "failed" };
  await logAudit(ctx, "approve", "question", id, "status: pending → approved");
  return { ok: true };
}

export async function rejectQuestion(id: number): Promise<StaffActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  const { error } = await ctx.client
    .from("questions")
    .update({ status: "rejected" })
    .eq("id", id)
    .eq("status", "pending");
  if (error) return { ok: false, error: "failed" };
  await logAudit(ctx, "reject", "question", id, "status: pending → rejected");
  return { ok: true };
}

export type BulkActionResult = StaffActionResult & { updated: number };

// Bulk approve/reject for the approvals queue: only rows still pending are
// touched, and `updated` counts the rows actually changed (read back via
// .select), so the UI can report the real number. One audit entry per call.
async function setStatusMany(
  ids: number[],
  status: "approved" | "rejected",
): Promise<BulkActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden", updated: 0 };
  const unique = [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))];
  if (unique.length === 0) return { ok: true, updated: 0 };
  const action = status === "approved" ? "approve_bulk" : "reject_bulk";
  const describe = (updated: number, note?: string) => {
    const shown = unique.slice(0, 5).join(", ");
    const rest = unique.length > 5 ? ` +${unique.length - 5} more` : "";
    return `status: pending → ${status} · ${updated} of ${unique.length} questions · ids: ${shown}${rest}${note ? ` · ${note}` : ""}`;
  };
  let updated = 0;
  const CHUNK = 200;
  for (let i = 0; i < unique.length; i += CHUNK) {
    const chunk = unique.slice(i, i + CHUNK);
    const { data, error } = await ctx.client
      .from("questions")
      .update({ status })
      .in("id", chunk)
      .eq("status", "pending")
      .select("id");
    if (error) {
      if (updated > 0) await logAudit(ctx, action, "question", unique[0], describe(updated, "partial — later chunk failed"));
      return { ok: false, error: "failed", updated };
    }
    updated += (data as { id: number }[] | null)?.length ?? 0;
  }
  if (updated > 0) await logAudit(ctx, action, "question", unique[0], describe(updated));
  return { ok: true, updated };
}

export async function approveMany(ids: number[]): Promise<BulkActionResult> {
  return setStatusMany(ids, "approved");
}

export async function rejectMany(ids: number[]): Promise<BulkActionResult> {
  return setStatusMany(ids, "rejected");
}

export async function setUserRole(userId: string, role: string): Promise<StaffActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  if (!["student", "instructor", "admin"].includes(role)) return { ok: false, error: "invalid" };
  if (userId === ctx.me.id) return { ok: false, error: "self" };
  const { data: before } = await ctx.client
    .from("profiles")
    .select("display_name, role")
    .eq("id", userId)
    .maybeSingle();
  const previous = before as { display_name: string | null; role: string } | null;
  const { error } = await ctx.client.from("profiles").update({ role }).eq("id", userId);
  if (error) return { ok: false, error: "failed" };
  await logAudit(
    ctx,
    "set_role",
    "user",
    userId,
    `${previous?.display_name ?? userId} · role: ${previous?.role ?? "?"} → ${role}`,
  );
  return { ok: true };
}

export type QuestionInput = {
  id?: number;
  topicId: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  // Optional stem figure URL; when optionsAreImages is true, each entry
  // of `options` is an image URL instead of text.
  imageUrl?: string;
  optionsAreImages?: boolean;
  source: "coaching" | "ai";
  intent: "draft" | "pending" | "approved";
};

export async function saveQuestion(input: QuestionInput): Promise<StaffActionResult & { id?: number }> {
  const ctx = await requireRole(["admin", "instructor"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  const question = input.question.trim();
  const options = input.options.map((o) => o.trim());
  if (!question || (options.length !== 4 && options.length !== 5) || options.some((o) => !o)) {
    return { ok: false, error: "invalid" };
  }
  if (!Number.isInteger(input.correctIndex) || input.correctIndex < 0 || input.correctIndex > 4) {
    return { ok: false, error: "invalid" };
  }
  if (!Number.isInteger(input.topicId) || input.topicId <= 0) return { ok: false, error: "invalid" };
  // Only admins may publish directly; instructors submit for approval.
  const status: QuestionStatus =
    ctx.me.role === "admin" ? input.intent : input.intent === "approved" ? "pending" : input.intent;

  const imageUrl = input.imageUrl?.trim() || null;
  const optionsAreImages = input.optionsAreImages ?? false;

  if (input.id) {
    // Editing: RLS restricts instructors to their own non-live questions.
    const { error } = await ctx.client
      .from("questions")
      .update({
        topic_id: input.topicId,
        question,
        options,
        correct_index: input.correctIndex,
        explanation: input.explanation.trim() || null,
        image_url: imageUrl,
        options_are_images: optionsAreImages,
        source: input.source,
        status,
      })
      .eq("id", input.id);
    if (error) return { ok: false, error: "failed" };
    await logAudit(ctx, "edit_question", "question", input.id, `status: ${status}`);
    return { ok: true, id: input.id };
  }
  const { data, error } = await ctx.client
    .from("questions")
    .insert({
      topic_id: input.topicId,
      question,
      options,
      correct_index: input.correctIndex,
      explanation: input.explanation.trim() || null,
      image_url: imageUrl,
      options_are_images: optionsAreImages,
      source: input.source,
      status,
      created_by: ctx.me.id,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "failed" };
  const newId = (data as { id: number }).id;
  await logAudit(ctx, "create_question", "question", newId, `status: ${status}`);
  return { ok: true, id: newId };
}
