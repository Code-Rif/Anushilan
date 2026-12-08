"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useCopy } from "../_components/site-shell";
import { requestPasswordReset, updatePassword } from "./actions";

export function ForgotPasswordForm() {
  const { t } = useCopy();
  const [state, action, pending] = useActionState(requestPasswordReset, {});

  return <main className="auth-main frame">
    <section className="form-card">
      <div className="form-rule" aria-hidden="true" />
      {state.sent ? (
        <div role="status" className="inbox">
          <h1>{t.inbox}</h1>
          <p>{t.resetInboxIntro} <strong dir="auto">{state.email}</strong></p>
          <p>{t.resetInboxHelp}</p>
          <Link href="/login" className="button primary">{t.login}<span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <>
          <h1>{t.forgotPassword}</h1><p className="intro">{t.forgotIntro}</p>
          <form action={action} className="credential-form">
            <label htmlFor="email">{t.email}</label>
            <input id="email" name="email" type="email" dir="ltr" required autoComplete="email"
              maxLength={254} defaultValue={state.email} aria-invalid={state.issue === "email"} />
            {state.issue && <p className="notice" role="alert">{t.errors[state.issue]}</p>}
            <button className="button primary" disabled={pending}>{pending ? t.pending : t.sendResetLink}<span aria-hidden="true">→</span></button>
          </form>
          <p className="form-switch">{t.haveAccount}{" "}
            <Link href="/login">{t.login}</Link></p>
        </>
      )}
    </section>
  </main>;
}

export function ResetPasswordForm() {
  const { t } = useCopy();
  const [state, action, pending] = useActionState(updatePassword, {});

  return <main className="auth-main frame">
    <section className="form-card">
      <div className="form-rule" aria-hidden="true" />
      <h1>{t.resetTitle}</h1><p className="intro">{t.resetIntro}</p>
      <form action={action} className="credential-form">
        <label htmlFor="password">{t.newPassword}</label>
        <input id="password" name="password" type="password" dir="ltr" required minLength={8}
          aria-describedby="password-hint" autoComplete="new-password" />
        <p className="field-hint" id="password-hint">{t.passwordHint}</p>
        <label htmlFor="confirm-password">{t.confirmPassword}</label>
        <input id="confirm-password" name="confirmPassword" type="password" dir="ltr" required autoComplete="new-password" />
        {state.issue && <p className="notice" role="alert">{t.errors[state.issue]}</p>}
        <button className="button primary" disabled={pending}>{pending ? t.pending : t.savePassword}<span aria-hidden="true">→</span></button>
      </form>
    </section>
  </main>;
}

export function ResetLinkExpired() {
  const { t } = useCopy();

  return <main className="auth-main frame">
    <section className="form-card">
      <div className="form-rule" aria-hidden="true" />
      <h1>{t.resetTitle}</h1>
      <p className="notice" role="alert">{t.resetExpired}</p>
      <Link href="/forgot-password" className="button primary">{t.requestNewLink}<span aria-hidden="true">→</span></Link>
    </section>
  </main>;
}
