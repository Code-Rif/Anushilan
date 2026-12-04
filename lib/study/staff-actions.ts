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

export async function approveQuestion(id: number): Promise<StaffActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  const { error } = await ctx.client
    .from("questions")
    .update({ status: "approved" })
    .eq("id", id)
    .eq("status", "pending");
  return error ? { ok: false, error: "failed" } : { ok: true };
}

export async function rejectQuestion(id: number): Promise<StaffActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  const { error } = await ctx.client
    .from("questions")
    .update({ status: "rejected" })
    .eq("id", id)
    .eq("status", "pending");
  return error ? { ok: false, error: "failed" } : { ok: true };
}

export async function setUserRole(userId: string, role: string): Promise<StaffActionResult> {
  const ctx = await requireRole(["admin"]);
  if (!ctx) return { ok: false, error: "forbidden" };
  if (!["student", "instructor", "admin"].includes(role)) return { ok: false, error: "invalid" };
  if (userId === ctx.me.id) return { ok: false, error: "self" };
  const { error } = await ctx.client.from("profiles").update({ role }).eq("id", userId);
  return error ? { ok: false, error: "failed" } : { ok: true };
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
    return error ? { ok: false, error: "failed" } : { ok: true, id: input.id };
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
  return { ok: true, id: (data as { id: number }).id };
}
