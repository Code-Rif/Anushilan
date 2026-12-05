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
  source: "coaching" | "ai";
  intent: "draft" | "pending" | "approved";
};

export async function saveQuestion(input: QuestionInput): Promise<StaffActionResult & { id?: number }> {
  const ctx = await requireRole(["admin", "instructor"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  const question = input.question.trim();
  const options = input.options.map((o) => o.trim());
  if (!question || options.length !== 4 || options.some((o) => !o)) {
    return { ok: false, error: "invalid" };
  }
  if (!Number.isInteger(input.correctIndex) || input.correctIndex < 0 || input.correctIndex > 3) {
    return { ok: false, error: "invalid" };
  }
  if (!Number.isInteger(input.topicId) || input.topicId <= 0) return { ok: false, error: "invalid" };
  // Only admins may publish directly; instructors submit for approval.
  const status: QuestionStatus =
    ctx.me.role === "admin" ? input.intent : input.intent === "approved" ? "pending" : input.intent;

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
