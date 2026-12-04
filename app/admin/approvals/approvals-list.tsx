"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { approveQuestion, rejectQuestion } from "@/lib/study/staff-actions";
import type { StaffQuestion } from "@/lib/study/staff";
import "../../study.css";

const format = new Intl.NumberFormat("bn-BD");

export default function ApprovalsList({ questions }: { questions: StaffQuestion[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);

  async function act(id: number, fn: (id: number) => Promise<{ ok: boolean }>) {
    setBusy(id);
    setFailed(null);
    const result = await fn(id);
    setBusy(null);
    if (result.ok) router.refresh();
    else setFailed(id);
  }

  if (questions.length === 0) {
    return (
      <section className="staff-card">
        <p>অনুমোদনের অপেক্ষায় কোনো প্রশ্ন নেই। ইনস্ট্রাক্টররা প্রশ্ন জমা দিলে এখানে দেখা যাবে।</p>
      </section>
    );
  }
  return (
    <div className="approval-list">
      {questions.map((q) => (
        <article key={q.id} className="staff-card">
          <div className="approval-head">
            <span className="chip-status pending">অনুমোদনের অপেক্ষায়</span>
            <span className="staff-note">
              {q.topicName ?? q.libraryGroup ?? "—"} · জমা দিয়েছেন: {q.creatorName ?? "—"}
            </span>
          </div>
          <p className="approval-q">{q.question}</p>
          <ol className="approval-opts">
            {q.options.map((option, i) => (
              <li key={i} className={i === q.correctIndex ? "correct" : undefined}>
                {option}
                {i === q.correctIndex && <span> ✓ সঠিক উত্তর</span>}
              </li>
            ))}
          </ol>
          {q.explanation ? (
            <p className="staff-note">ব্যাখ্যা: {q.explanation}</p>
          ) : (
            <p className="staff-note warn-text">⚠ এই প্রশ্নে ব্যাখ্যা নেই</p>
          )}
          <div className="approval-actions">
            <button
              type="button"
              className="button cta-primary"
              disabled={busy === q.id}
              onClick={() => act(q.id, approveQuestion)}
            >
              অনুমোদন করো
            </button>
            <button
              type="button"
              className="button outline"
              disabled={busy === q.id}
              onClick={() => act(q.id, rejectQuestion)}
            >
              ফেরত পাঠাও
            </button>
            {failed === q.id && (
              <span className="notice" role="alert">
                কাজটি করা যায়নি — আবার চেষ্টা করো।
              </span>
            )}
            <span className="staff-note">#{format.format(q.id)}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
