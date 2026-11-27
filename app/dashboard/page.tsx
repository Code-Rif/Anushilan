import { Suspense } from "react";
import { requireStudent } from "@/lib/supabase/server";
import { findQuiz, quizzes, scoreAttempt } from "@/lib/quiz/catalog";
import StudentDashboard from "./student-dashboard";

export const metadata = { title: "ড্যাশবোর্ড | অনুশীলন" };

async function Account() {
  const { client, userId, email } = await requireStudent();
  const { data } = await client.from("quiz_attempts").select("id, quiz_key, completed_at, answers")
    .eq("user_id", userId).in("quiz_key", quizzes.map(quiz => quiz.key)).order("completed_at", { ascending: false }).limit(10);
  const attempts = data?.flatMap(row => {
    const quiz = findQuiz(row.quiz_key);
    return quiz ? [{ id: row.id, date: row.completed_at, title: quiz.title, total: quiz.questions.length,
      score: scoreAttempt(quiz.questions, row.answers) }] : [];
  }) ?? null;
  return <StudentDashboard email={email} attempts={attempts} />;
}

export default function DashboardPage() {
  return <Suspense fallback={null}><Account /></Suspense>;
}
