import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMyStaffProfile, getQuestionForEdit, listTopicsForForm } from "@/lib/study/staff";
import QuestionForm from "../../question-form";

export const instant = false;

async function Edit({ id }: { id: string }) {
  const questionId = Number.parseInt(id, 10);
  if (!Number.isInteger(questionId) || questionId <= 0) notFound();
  const [question, topics, me] = await Promise.all([
    getQuestionForEdit(questionId),
    listTopicsForForm(),
    getMyStaffProfile(),
  ]);
  if (!question || !topics || !me) notFound();
  // Only the creator (or an admin) may edit, and never a live question here.
  if (me.role !== "admin" && question.createdBy !== me.id) notFound();
  if (question.status === "approved" && me.role !== "admin") notFound();
  return (
    <>
      <h1 className="staff-h1">প্রশ্ন সম্পাদনা</h1>
      <QuestionForm topics={topics} existing={question} isAdmin={me.role === "admin"} />
    </>
  );
}

export default async function EditQuestionPage(props: PageProps<"/studio/edit/[id]">) {
  const { id } = await props.params;
  return (
    <Suspense fallback={null}>
      <Edit id={id} />
    </Suspense>
  );
}
