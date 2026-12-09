import { Suspense } from "react";
import Link from "next/link";
import { getMyStaffProfile, listMyQuestions, type QuestionStatus } from "@/lib/study/staff";

export const instant = false;

const format = new Intl.NumberFormat("bn-BD");

const STATUS_LABEL: Record<QuestionStatus, string> = {
  draft: "খসড়া",
  pending: "অনুমোদনের অপেক্ষায়",
  approved: "অনুমোদিত",
  rejected: "ফেরত পাঠানো হয়েছে",
};

async function Mine() {
  const me = await getMyStaffProfile();
  if (!me) return null;
  const questions = await listMyQuestions(me.id);
  if (!questions) {
    return (
      <section className="staff-card">
        <p>তথ্য লোড করা যায়নি। স্টাফ টেবিলগুলো এখনো তৈরি না হয়ে থাকলে প্রথমে add-staff.sql রান করতে হবে।</p>
      </section>
    );
  }
  const counts = {
    draft: questions.filter((q) => q.status === "draft").length,
    pending: questions.filter((q) => q.status === "pending").length,
    approved: questions.filter((q) => q.status === "approved").length,
    rejected: questions.filter((q) => q.status === "rejected").length,
  };
  return (
    <>
      <h1 className="staff-h1">আমার প্রশ্নসমূহ</h1>
      <div className="stat-cards">
        <section>
          <strong>{format.format(counts.approved)}</strong>
          <span>অনুমোদিত (লাইভ)</span>
        </section>
        <section>
          <strong>{format.format(counts.pending)}</strong>
          <span>অনুমোদনের অপেক্ষায়</span>
        </section>
        <section>
          <strong>{format.format(counts.draft)}</strong>
          <span>খসড়া</span>
        </section>
        <section>
          <strong>{format.format(counts.rejected)}</strong>
          <span>ফেরত পাঠানো</span>
        </section>
      </div>
      <p>
        <Link className="button cta-primary" href="/studio/new">
          + নতুন প্রশ্ন তৈরি করো
        </Link>
      </p>
      {questions.length === 0 ? (
        <section className="staff-card">
          <p>এখনো কোনো প্রশ্ন তৈরি করোনি। নতুন প্রশ্ন বানিয়ে খসড়া রাখো, তৈরি হলে অনুমোদনের জন্য পাঠাও।</p>
        </section>
      ) : (
        <div className="staff-table-wrap">
          <table className="staff-table">
            <thead>
              <tr>
                <th>প্রশ্ন</th>
                <th>টপিক</th>
                <th>স্ট্যাটাস</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q) => (
                <tr key={q.id}>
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
                  <td>{q.topicName ?? "—"}</td>
                  <td>
                    <span className={`chip-status ${q.status}`}>{STATUS_LABEL[q.status]}</span>
                  </td>
                  <td>
                    {q.status !== "approved" && (
                      <Link className="text-link" href={`/studio/edit/${q.id}`}>
                        সম্পাদনা →
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function StudioHomePage() {
  return (
    <Suspense fallback={null}>
      <Mine />
    </Suspense>
  );
}
