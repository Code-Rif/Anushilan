import { Suspense } from "react";
import { getMyStaffProfile, listTopicsForForm } from "@/lib/study/staff";
import QuestionForm from "../question-form";

export const instant = false;

async function NewQuestion() {
  const [topics, me] = await Promise.all([listTopicsForForm(), getMyStaffProfile()]);
  if (!topics || !me) {
    return (
      <section className="staff-card">
        <p>তথ্য লোড করা যায়নি।</p>
      </section>
    );
  }
  return (
    <>
      <h1 className="staff-h1">নতুন প্রশ্ন</h1>
      <QuestionForm topics={topics} isAdmin={me.role === "admin"} />
    </>
  );
}

export default function NewQuestionPage() {
  return (
    <Suspense fallback={null}>
      <NewQuestion />
    </Suspense>
  );
}
