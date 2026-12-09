import { Suspense } from "react";
import Link from "next/link";
import { hasDuplicateOptions, listAllQuestions, type StaffQuestion } from "@/lib/study/staff";

export const instant = false;

const format = new Intl.NumberFormat("bn-BD");

const STATUS_LABEL: Record<StaffQuestion["status"], string> = {
  draft: "খসড়া",
  pending: "অপেক্ষমাণ",
  approved: "অনুমোদিত",
  rejected: "ফেরত পাঠানো",
};

type Issue = "all" | "dup" | "noexp" | "ai";

function matches(q: StaffQuestion, issue: Issue): boolean {
  if (issue === "dup") return hasDuplicateOptions(q.options);
  if (issue === "noexp") return !q.explanation;
  if (issue === "ai") return q.source === "ai";
  return true;
}

async function Bank({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.issue) ? params.issue[0] : params.issue;
  const issue: Issue = raw === "dup" || raw === "noexp" || raw === "ai" ? raw : "all";
  const all = await listAllQuestions();
  if (!all) {
    return (
      <section className="staff-card">
        <p>তথ্য লোড করা যায়নি।</p>
      </section>
    );
  }
  const filtered = all.filter((q) => matches(q, issue));
  const shown = filtered.slice(0, 100);
  const chips: { key: Issue; label: string }[] = [
    { key: "all", label: "সব প্রশ্ন" },
    { key: "dup", label: "ডুপ্লিকেট অপশন" },
    { key: "noexp", label: "ব্যাখ্যা নেই" },
    { key: "ai", label: "AI উৎস" },
  ];
  return (
    <>
      <h1 className="staff-h1">প্রশ্ন ব্যাংক</h1>
      <div className="chip-row">
        {chips.map((chip) => (
          <Link
            key={chip.key}
            className={issue === chip.key ? "chip on" : "chip"}
            href={chip.key === "all" ? "/admin/questions" : `/admin/questions?issue=${chip.key}`}
          >
            {chip.label}
          </Link>
        ))}
      </div>
      <p className="staff-note">
        মোট {format.format(filtered.length)}টি প্রশ্ন মিলেছে
        {filtered.length > shown.length && <> — প্রথম {format.format(shown.length)}টি দেখানো হচ্ছে</>}।
      </p>
      <div className="staff-table-wrap">
        <table className="staff-table">
          <thead>
            <tr>
              <th>#</th>
              <th>প্রশ্ন</th>
              <th>টপিক</th>
              <th>উৎস</th>
              <th>স্ট্যাটাস</th>
              <th>সমস্যা</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((q) => (
              <tr key={q.id}>
                <td>{format.format(q.id)}</td>
                <td className="q-cell">
                  {q.question}
                  {q.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="question-figure is-small" src={q.imageUrl} alt="প্রশ্নের ছবি" loading="lazy" />
                  )}
                  {q.optionsAreImages &&
                    q.options.map((option, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} className="option-image" src={option} alt="অপশনের ছবি" loading="lazy" />
                    ))}
                </td>
                <td>{q.topicName ?? q.libraryGroup ?? "—"}</td>
                <td>{q.source ?? "—"}</td>
                <td>
                  <span className={`chip-status ${q.status}`}>{STATUS_LABEL[q.status]}</span>
                </td>
                <td>
                  {hasDuplicateOptions(q.options) && <span className="warn-text">ডুপ্লিকেট অপশন </span>}
                  {!q.explanation && <span className="warn-text">ব্যাখ্যা নেই</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminQuestionsPage(props: PageProps<"/admin/questions">) {
  return (
    <Suspense fallback={null}>
      <Bank searchParams={props.searchParams} />
    </Suspense>
  );
}
