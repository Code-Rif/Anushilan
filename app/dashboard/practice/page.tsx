import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireStudent } from "@/lib/supabase/server";
import { quizzes, findQuiz } from "@/lib/quiz/catalog";
import PracticeSheet from "../../practice/practice-sheet";
import { submitQuiz } from "./actions";

type Props = PageProps<"/dashboard/practice">;

async function Practice({ searchParams }: Props) {
  const { client, userId } = await requireStudent();
  const { attempt, topic } = await searchParams;
  if (attempt === undefined) {
    const quiz = topic === undefined ? quizzes[0] : findQuiz(topic);
    if (!quiz) notFound();
    return <PracticeSheet key={quiz.key} quiz={quiz} saveAction={submitQuiz.bind(null, quiz.key, randomUUID())} />;
  }
  if (typeof attempt !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(attempt)) notFound();
  const { data, error } = await client.from("quiz_attempts").select("answers, quiz_key")
    .eq("user_id", userId).eq("id", attempt).maybeSingle();
  if (error) throw new Error("Could not load practice result");
  const quiz = findQuiz(data?.quiz_key);
  if (!data || !quiz) notFound();
  return <PracticeSheet key={attempt} quiz={quiz} saveAction={submitQuiz.bind(null, quiz.key, attempt)} result={data.answers} />;
}

export default function PracticePage(props: Props) {
  return <Suspense fallback={null}><Practice {...props} /></Suspense>;
}
