"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  approveMany,
  approveQuestion,
  rejectMany,
  rejectQuestion,
} from "@/lib/study/staff-actions";
import type { StaffQuestion } from "@/lib/study/staff";
import "../../study.css";

const format = new Intl.NumberFormat("bn-BD");

const SOURCE_LABELS: Record<string, string> = {
  ai: "AI উৎস",
  coaching: "কোচিং উৎস",
};

function topicKey(q: StaffQuestion): string {
  return q.topicName ?? q.libraryGroup ?? "—";
}

export default function ApprovalsList({ questions }: { questions: StaffQuestion[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [topicFilter, setTopicFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [confirming, setConfirming] = useState<"approve" | "reject" | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const topics = useMemo(
    () => [...new Set(questions.map(topicKey))].sort((a, b) => a.localeCompare(b, "bn")),
    [questions],
  );
  const sources = useMemo(
    () =>
      [...new Set(questions.map((q) => q.source).filter((s): s is string => !!s))].sort(),
    [questions],
  );
  const visible = useMemo(
    () =>
      questions.filter(
        (q) =>
          (topicFilter === "all" || topicKey(q) === topicFilter) &&
          (sourceFilter === "all" || q.source === sourceFilter),
      ),
    [questions, topicFilter, sourceFilter],
  );

  // Selections for questions that left the queue (approved/rejected since)
  // are ignored everywhere via this derived set — never acted on.
  const effectiveSelected = useMemo(() => {
    const alive = new Set(questions.map((q) => q.id));
    return new Set([...selected].filter((id) => alive.has(id)));
  }, [questions, selected]);

  const visibleSelected = visible.reduce((n, q) => (selected.has(q.id) ? n + 1 : n), 0);
  const allVisibleSelected = visible.length > 0 && visibleSelected === visible.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = visibleSelected > 0 && !allVisibleSelected;
    }
  }, [visibleSelected, allVisibleSelected]);

  // Changing a filter clears the selection, so a bulk action can never hit
  // questions the admin is no longer looking at.
  function changeFilter(setter: (value: string) => void, value: string) {
    setter(value);
    setSelected(new Set());
    setConfirming(null);
  }

  function toggle(id: number, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
    setConfirming(null);
  }

  function toggleAll(on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const q of visible) {
        if (on) next.add(q.id);
        else next.delete(q.id);
      }
      return next;
    });
    setConfirming(null);
  }

  async function act(id: number, fn: (id: number) => Promise<{ ok: boolean }>) {
    setBusy(id);
    setFailed(null);
    const result = await fn(id);
    setBusy(null);
    if (result.ok) router.refresh();
    else setFailed(id);
  }

  async function runBulk(kind: "approve" | "reject") {
    const ids = [...effectiveSelected];
    if (ids.length === 0 || bulkBusy) return;
    setBulkBusy(true);
    setNotice(null);
    const result = kind === "approve" ? await approveMany(ids) : await rejectMany(ids);
    setBulkBusy(false);
    setConfirming(null);
    if (result.ok) {
      setSelected(new Set());
      setNotice(
        kind === "approve"
          ? `${format.format(result.updated)}টি প্রশ্ন অনুমোদন করা হয়েছে।`
          : `${format.format(result.updated)}টি প্রশ্ন বাতিল করা হয়েছে।`,
      );
      router.refresh();
    } else if (result.updated > 0) {
      setNotice(
        `${format.format(result.updated)}টি প্রশ্নে কাজ হয়েছে, বাকিগুলোতে সমস্যা হয়েছে — তালিকা আবার দেখে চেষ্টা করো।`,
      );
      router.refresh();
    } else {
      setNotice("কাজটি করা যায়নি — আবার চেষ্টা করো।");
    }
  }

  if (questions.length === 0) {
    return (
      <section className="staff-card">
        <p>অনুমোদনের অপেক্ষায় কোনো প্রশ্ন নেই। ইনস্ট্রাক্টররা প্রশ্ন জমা দিলে এখানে দেখা যাবে।</p>
      </section>
    );
  }

  const anyBusy = bulkBusy || busy !== null;

  return (
    <>
      <div className="approval-toolbar">
        <label className="approval-check-label">
          <input
            ref={selectAllRef}
            type="checkbox"
            className="approval-check"
            checked={allVisibleSelected}
            disabled={visible.length === 0 || anyBusy}
            onChange={(e) => toggleAll(e.target.checked)}
          />
          দেখানো সবগুলো নির্বাচন করো
        </label>
        <label className="approval-filter">
          টপিক
          <select
            value={topicFilter}
            disabled={anyBusy}
            onChange={(e) => changeFilter(setTopicFilter, e.target.value)}
          >
            <option value="all">সব টপিক</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </label>
        <label className="approval-filter">
          উৎস
          <select
            value={sourceFilter}
            disabled={anyBusy}
            onChange={(e) => changeFilter(setSourceFilter, e.target.value)}
          >
            <option value="all">সব উৎস</option>
            {sources.map((source) => (
              <option key={source} value={source}>
                {SOURCE_LABELS[source] ?? source}
              </option>
            ))}
          </select>
        </label>
        <span className="staff-note">{format.format(visible.length)}টি প্রশ্ন দেখানো হচ্ছে</span>
      </div>

      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      {visible.length === 0 ? (
        <section className="staff-card">
          <p>এই ফিল্টারে কোনো প্রশ্ন নেই।</p>
        </section>
      ) : (
        <div className="approval-list">
          {visible.map((q) => (
            <article key={q.id} className="staff-card">
              <div className="approval-head">
                <input
                  type="checkbox"
                  className="approval-check"
                  aria-label="প্রশ্নটি নির্বাচন করো"
                  checked={selected.has(q.id)}
                  disabled={anyBusy}
                  onChange={(e) => toggle(q.id, e.target.checked)}
                />
                <span className="chip-status pending">অনুমোদনের অপেক্ষায়</span>
                <span className="staff-note">
                  {q.topicName ?? q.libraryGroup ?? "—"} · জমা দিয়েছেন: {q.creatorName ?? "—"}
                  {q.source ? ` · উৎস: ${SOURCE_LABELS[q.source] ?? q.source}` : ""}
                </span>
              </div>
              <p className="approval-q">{q.question}</p>
              {q.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="question-figure is-small" src={q.imageUrl} alt="প্রশ্নের ছবি" loading="lazy" />
              )}
              <ol className="approval-opts">
                {q.options.map((option, i) => (
                  <li key={i} className={i === q.correctIndex ? "correct" : undefined}>
                    {q.optionsAreImages ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="option-image" src={option} alt="অপশনের ছবি" loading="lazy" />
                    ) : (
                      option
                    )}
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
                  disabled={busy === q.id || bulkBusy}
                  onClick={() => act(q.id, approveQuestion)}
                >
                  অনুমোদন করো
                </button>
                <button
                  type="button"
                  className="button outline"
                  disabled={busy === q.id || bulkBusy}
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
      )}

      {effectiveSelected.size > 0 && (
        <div className="bulk-bar">
          {confirming === null ? (
            <>
              <strong>{format.format(effectiveSelected.size)}টি নির্বাচিত</strong>
              <div className="bulk-bar-actions">
                <button
                  type="button"
                  className="button cta-primary"
                  disabled={anyBusy}
                  onClick={() => setConfirming("approve")}
                >
                  সব অনুমোদন করো
                </button>
                <button
                  type="button"
                  className="button outline"
                  disabled={anyBusy}
                  onClick={() => setConfirming("reject")}
                >
                  সব বাতিল করো
                </button>
                <button
                  type="button"
                  className="bulk-clear"
                  disabled={anyBusy}
                  onClick={() => setSelected(new Set())}
                >
                  নির্বাচন মোছো
                </button>
              </div>
            </>
          ) : (
            <>
              <strong>
                নিশ্চিত তো? {format.format(effectiveSelected.size)}টি প্রশ্ন{" "}
                {confirming === "approve" ? "অনুমোদিত হবে।" : "বাতিল হবে।"}
              </strong>
              <div className="bulk-bar-actions">
                <button
                  type="button"
                  className="button cta-primary"
                  disabled={bulkBusy}
                  onClick={() => runBulk(confirming)}
                >
                  {bulkBusy
                    ? "কাজ চলছে…"
                    : confirming === "approve"
                      ? "হ্যাঁ, অনুমোদন করো"
                      : "হ্যাঁ, বাতিল করো"}
                </button>
                <button
                  type="button"
                  className="button outline"
                  disabled={bulkBusy}
                  onClick={() => setConfirming(null)}
                >
                  থামো
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
