"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import type { AuthError } from "@supabase/supabase-js";

export type AuthMode = "register" | "login";
export type AuthIssue = "email" | "password" | "short" | "credentials" | "unconfirmed" |
  "weak" | "rate" | "unavailable" | "failed" | "emailRejected";
export type AuthState = { email?: string; issue?: AuthIssue; checkInbox?: boolean };

function issueFor(error: AuthError): AuthIssue {
  if (error.status === 429) return "rate";
  switch (error.code) {
    case "invalid_credentials": return "credentials";
    case "email_not_confirmed": return "unconfirmed";
    case "weak_password": return "weak";
    case "email_address_invalid": return "email";
    case "email_address_not_authorized": return "emailRejected";
    default: return "failed";
  }
}

export async function authenticate(mode: AuthMode, _previous: AuthState, form: FormData): Promise<AuthState> {
  const input = form.get("email");
  const email = typeof input === "string" ? input.trim() : "";
  const password = form.get("password");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { email, issue: "email" };
  if (typeof password !== "string" || !password) return { email, issue: "password" };
  if (mode === "register" && password.length < 8) return { email, issue: "short" };

  const client = await createAuthClient();
  if (!client) return { email, issue: "unavailable" };
  const result = mode === "register"
    ? await client.auth.signUp({ email, password })
    : await client.auth.signInWithPassword({ email, password });

  if (result.error) return { email, issue: issueFor(result.error) };
  if (mode === "register" && !result.data.session) return { email, checkInbox: true };
  redirect("/dashboard");
}

export async function logout() {
  const client = await createAuthClient();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) return { failed: true };
  }
  redirect("/login");
}

export async function requestReset(_previous: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { issue: "email" };
  const client = await createAuthClient();
  if (!client) return { issue: "unavailable" };
  const { error } = await client.auth.resetPasswordForEmail(email);
  return error ? { issue: issueFor(error) } : { checkInbox: true };
}

export async function savePassword(_previous: AuthState, form: FormData): Promise<AuthState> {
  const password = form.get("password");
  if (typeof password !== "string" || password.length < 8) return { issue: "short" };
  const client = await createAuthClient();
  if (!client) return { issue: "unavailable" };
  const { data } = await client.auth.getUser();
  if (!data.user?.email_confirmed_at) redirect("/forgot-password");
  const { error } = await client.auth.updateUser({ password });
  if (error) return { issue: issueFor(error) };
  redirect("/dashboard");
}
