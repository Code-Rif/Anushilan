"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import { useCopy } from "../_components/site-shell";
import { authenticate, type AuthMode } from "./actions";

function LoginNotice() {
  const { t } = useCopy();
  const notice = useSearchParams().get("notice");
  const message = notice === "confirmation" ? t.confirmation : notice === "unavailable" ? t.errors.unavailable
    : notice === "password-reset" ? t.passwordChanged : null;
  return message && <p className="notice" role="alert">{message}</p>;
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const { t } = useCopy();
  const [state, action, pending] = useActionState(authenticate.bind(null, mode), {});
  const register = mode === "register";
  const title = register ? t.register : t.login;

  return <main className="auth-main frame">
    <section className="form-card">
      <div className="form-rule" aria-hidden="true" />
      {state.checkInbox ? (
        <div role="status" className="inbox">
          <h1>{t.inbox}</h1>
          <p>{t.inboxIntro} <strong dir="auto">{state.email}</strong></p>
          <p>{t.inboxHelp}</p>
          <Link href="/login" className="button primary">{t.login}<span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <>
          <h1>{title}</h1><p className="intro">{register ? t.registerIntro : t.loginIntro}</p>
          <form action={action} className="credential-form">
            <label htmlFor="email">{t.email}</label>
            <input id="email" name="email" type="email" dir="ltr" required autoComplete="email"
              maxLength={254} defaultValue={state.email} aria-invalid={state.issue === "email"} />
            <label htmlFor="password">{t.password}</label>
            <input id="password" name="password" type="password" dir="ltr" required minLength={register ? 8 : undefined}
              aria-describedby={register ? "password-hint" : undefined} autoComplete={register ? "new-password" : "current-password"} />
            {register && <p className="field-hint" id="password-hint">{t.passwordHint}</p>}
            {state.issue && <p className="notice" role="alert">{t.errors[state.issue]}</p>}
            {!state.issue && !register && <Suspense fallback={null}><LoginNotice /></Suspense>}
            <button className="button primary" disabled={pending}>{pending ? t.pending : title}<span aria-hidden="true">→</span></button>
          </form>
          {!register && <p className="form-switch"><Link href="/forgot-password">{t.forgotPassword}</Link></p>}
          <p className="form-switch">{register ? t.haveAccount : t.needAccount}{" "}
            <Link href={register ? "/login" : "/register"}>{register ? t.login : t.register}</Link></p>
        </>
      )}
    </section>
  </main>;
}
