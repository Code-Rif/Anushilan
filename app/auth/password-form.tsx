"use client";

import { useActionState } from "react";
import { useCopy } from "../site-shell";
import { requestReset, savePassword } from "./actions";

export default function PasswordForm({ change = false }: { change?: boolean }) {
  const { t } = useCopy();
  const [state, action, pending] = useActionState(change ? savePassword : requestReset, {});
  return <main className="auth-main frame"><section className="form-card">
    <h1>{change ? t.newPassword : t.resetPassword}</h1>
    {state.checkInbox ? <p role="status" className="intro">{t.resetSent}</p> :
      <form action={action} className="credential-form">
        {change ? <>
          <label htmlFor="new-password">{t.newPassword}</label>
          <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="password-hint" />
          <p id="password-hint" className="field-hint">{t.passwordHint}</p>
        </> : <>
          <label htmlFor="reset-email">{t.email}</label>
          <input id="reset-email" name="email" type="email" autoComplete="email" maxLength={254} required />
        </>}
        {state.issue && <p role="alert" className="notice">{t.errors[state.issue]}</p>}
        <button disabled={pending} className="button primary">{pending ? t.pending : change ? t.savePassword : t.sendReset}</button>
      </form>}
  </section></main>;
}
