import { Suspense } from "react";
import { listAuditLog } from "@/lib/study/staff";

export const instant = false;

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short" });

const ACTION_LABELS: Record<string, string> = {
  approve: "প্রশ্ন অনুমোদন",
  reject: "প্রশ্ন বাতিল",
  approve_bulk: "একসঙ্গে অনুমোদন",
  reject_bulk: "একসঙ্গে বাতিল",
  set_role: "রোল পরিবর্তন",
  create_question: "নতুন প্রশ্ন",
  edit_question: "প্রশ্ন সম্পাদনা",
};

function targetLabel(targetType: string, targetId: string | null): string {
  if (targetType === "question") return targetId ? `প্রশ্ন #${targetId}` : "প্রশ্ন";
  if (targetType === "user") return "ব্যবহারকারী";
  return targetId ? `${targetType} #${targetId}` : targetType;
}

async function Audit() {
  const entries = await listAuditLog();
  if (!entries) {
    return (
      <section className="staff-card">
        <p>তথ্য লোড করা যায়নি।</p>
      </section>
    );
  }
  return (
    <>
      <h1 className="staff-h1">অডিট লগ</h1>
      <p className="staff-note">
        স্টাফদের প্রতিটি কনটেন্ট ও অ্যাকাউন্ট-বদলের কাজ এখানে জমা থাকে — প্রশ্ন অনুমোদন/বাতিল, প্রশ্ন
        তৈরি/সম্পাদনা আর রোল পরিবর্তন। সর্বশেষ ১০০টি ঘটনা দেখানো হচ্ছে; লগের এন্ট্রি বদলানো বা মোছা
        যায় না।
      </p>
      {entries.length === 0 ? (
        <section className="staff-card">
          <p>এখনও কোনো স্টাফ কাজ লগ হয়নি।</p>
        </section>
      ) : (
        <div className="staff-table-wrap">
          <table className="staff-table">
            <thead>
              <tr>
                <th>সময়</th>
                <th>কে করেছেন</th>
                <th>কাজ</th>
                <th>লক্ষ্য</th>
                <th>বিবরণ</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{dateFormat.format(new Date(entry.createdAt))}</td>
                  <td>{entry.actorName ?? entry.actorEmail ?? "—"}</td>
                  <td>{ACTION_LABELS[entry.action] ?? entry.action}</td>
                  <td>{targetLabel(entry.targetType, entry.targetId)}</td>
                  <td>{entry.detail ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function AdminAuditPage() {
  return (
    <Suspense fallback={null}>
      <Audit />
    </Suspense>
  );
}
