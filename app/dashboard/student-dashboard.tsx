"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logout } from "../auth/actions";
import { useCopy } from "../site-shell";

export default function StudentDashboard({ email }: { email: string }) {
  const { t } = useCopy();
  const [state, action, pending] = useActionState(logout, undefined);
  return <main className="frame dashboard-main">
    <h1>{t.dashboard}</h1>
    <section className="account-bar">
      <div><h2>{t.account}</h2><strong dir="auto">{email}</strong></div>
      <form action={action}><button className="button outline" disabled={pending}>{pending ? t.pending : t.logout}</button>
        {state?.failed && <p className="notice" role="alert">{t.logoutError}</p>}</form>
    </section>
    <div className="dashboard-grid">
      <section><h2>{t.exams}</h2><p>{t.noExams}</p><Link href="/#sample" className="text-link">{t.trySample} ↓</Link></section>
      <section><h2>{t.progress}</h2><p>{t.noLessons}</p></section>
    </div>
  </main>;
}
