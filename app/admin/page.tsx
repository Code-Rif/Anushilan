import { Suspense } from "react";
import Link from "next/link";
import { getAdminOverview } from "@/lib/study/staff";
import { getPracticeIndex } from "@/lib/study/data";

export const instant = false;

const format = new Intl.NumberFormat("bn-BD");

async function Overview() {
  const [overview, index] = await Promise.all([getAdminOverview(), getPracticeIndex()]);
  if (!overview) {
    return (
      <section className="staff-card">
        <h1>ওভারভিউ</h1>
        <p>তথ্য লোড করা যায়নি। স্টাফ টেবিলগুলো এখনো তৈরি না হয়ে থাকলে প্রথমে add-staff.sql রান করতে হবে।</p>
      </section>
    );
  }
  const bangla = index?.banglaQuestions ?? 0;
  const total = index?.totalQuestions ?? 0;
  const others = Math.max(0, total - bangla);
  const banglaPct = total > 0 ? Math.round((bangla / total) * 100) : 0;
  return (
    <>
      <h1 className="staff-h1">ওভারভিউ</h1>
      <div className="stat-cards">
        <section>
          <strong>{format.format(overview.users)}</strong>
          <span>মোট ব্যবহারকারী</span>
        </section>
        <section>
          <strong>{format.format(overview.questionsTotal)}</strong>
          <span>প্রশ্ন ব্যাংকে মোট প্রশ্ন (সব স্ট্যাটাস)</span>
        </section>
        <section>
          <strong>{format.format(overview.attempts)}</strong>
          <span>মোট কুইজ দেওয়া হয়েছে</span>
        </section>
        <section>
          <strong>{format.format(overview.enrollments)}</strong>
          <span>কোর্সে ভর্তি</span>
        </section>
        <section className={overview.pending > 0 ? "warn" : undefined}>
          <strong>{format.format(overview.pending)}</strong>
          <span>অনুমোদনের অপেক্ষায়</span>
          {overview.pending > 0 && (
            <Link className="text-link" href="/admin/approvals">
              সারি দেখো →
            </Link>
          )}
        </section>
      </div>

      <section className="staff-card">
        <h2>কনটেন্টের অবস্থা</h2>
        <p className="staff-note">
          স্বতন্ত্র প্রশ্ন {format.format(total)}টি — বাংলা ব্যাকরণ {format.format(bangla)}টি ({format.format(banglaPct)}%),
          অন্যান্য বিষয় {format.format(others)}টি। ব্যাংক গণিত, ইংরেজি, GK ও ICT-তে কনটেন্ট বাড়ানোই এখন সবচেয়ে বড় কাজ।
        </p>
        <div className="course-bar big">
          <i style={{ width: `${banglaPct}%` }} />
        </div>
        <ul className="issue-list">
          <li>
            ডুপ্লিকেট অপশন আছে এমন প্রশ্ন: <strong>{format.format(overview.duplicateOptionQuestions)}টি</strong>{" "}
            <Link className="text-link" href="/admin/questions?issue=dup">
              দেখো →
            </Link>
          </li>
          <li>
            ব্যাখ্যা নেই এমন প্রশ্ন: <strong>{format.format(overview.missingExplanation)}টি</strong>{" "}
            <Link className="text-link" href="/admin/questions?issue=noexp">
              দেখো →
            </Link>
          </li>
          <li>
            AI উৎসের প্রশ্ন (যাচাই বাকি): <strong>{format.format(overview.aiSource)}টি</strong>{" "}
            <Link className="text-link" href="/admin/questions?issue=ai">
              দেখো →
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}

export default function AdminHomePage() {
  return (
    <Suspense fallback={null}>
      <Overview />
    </Suspense>
  );
}
