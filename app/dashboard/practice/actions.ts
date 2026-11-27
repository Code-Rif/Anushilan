"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/supabase/server";
import { findQuiz, readQuizAnswers } from "@/lib/quiz/catalog";

export type SubmitIssue = "invalidQuiz" | "saveError" | null;

export async function submitQuiz(quizKey: string, attemptId: string, _previous: SubmitIssue, form: FormData): Promise<SubmitIssue> {
  const { client } = await requireStudent({ readOnly: false });
  const quiz = findQuiz(quizKey);
  if (!quiz) return "invalidQuiz";
  const answers = readQuizAnswers(quiz.questions, form);
  if (!answers) return "invalidQuiz";

  const { error } = await client.from("quiz_attempts").insert({ id: attemptId, quiz_key: quizKey, answers });
  // Replaying a completed form opens the original attempt.
  if (error && error.code !== "23505") return "saveError";
  revalidatePath("/dashboard");
  redirect("/dashboard/practice?attempt=" + attemptId);
}
