import { Suspense } from "react";
import { listPendingQuestions } from "@/lib/study/staff";
import ApprovalsList from "./approvals-list";

export const instant = false;

async function Queue() {
  const questions = await listPendingQuestions();
  return (
    <>
      <h1 className="staff-h1">অনুমোদনের সারি</h1>
      {questions === null ? (
        <section className="staff-card">
          <p>তথ্য লোড করা যায়নি।</p>
        </section>
      ) : (
        <ApprovalsList questions={questions} />
      )}
    </>
  );
}

export default function ApprovalsPage() {
  return (
    <Suspense fallback={null}>
      <Queue />
    </Suspense>
  );
}
