"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import type { AuthError } from "@supabase/supabase-js";

export type AuthMode = "register" | "login";
export type AuthIssue = "email" | "password" | "short" | "credentials" | "unconfirmed" |
  "weak" | "rate" | "unavailable" | "failed" | "emailRejected" | "mismatch" | "expired";
export type AuthState = { email?: string; issue?: AuthIssue; checkInbox?: boolean };
export type RecoveryState = { email?: string; issue?: AuthIssue; sent?: boolean };
export type PasswordState = { issue?: AuthIssue };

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
  if (mode === "login" && result.data.user) {
    const { data: profile } = await client
      .from("profiles")
      .select("role")
      .eq("id", result.data.user.id)
      .maybeSingle();
    const role = (profile as { role?: string } | null)?.role;
    if (role === "admin") redirect("/admin");
    if (role === "instructor") redirect("/studio");
  }
  redirect("/dashboard");
}

// The origin the visitor is actually on, so emailed links point back at the
// same deployment (production, mirror or localhost) that served the form.
async function requestOrigin(): Promise<string | null> {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  if (origin) return origin;
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  if (!host) return null;
  return `${hdrs.get("x-forwarded-proto") ?? "http"}://${host}`;
}

export async function requestPasswordReset(_previous: RecoveryState, form: FormData): Promise<RecoveryState> {
  const input = form.get("email");
  const email = typeof input === "string" ? input.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { email, issue: "email" };
  const client = await createAuthClient();
  if (!client) return { email, issue: "unavailable" };
  const origin = await requestOrigin();
  // The outcome shown is identical whether or not the address has an account,
  // so this form can never be used to probe which emails are registered; any
  // service error is folded into the same neutral "sent" state.
  await client.auth.resetPasswordForEmail(email, {
    redirectTo: origin ? `${origin}/auth/confirm?next=/reset-password` : undefined,
  });
  return { email, sent: true };
}

export async function updatePassword(_previous: PasswordState, form: FormData): Promise<PasswordState> {
  const password = form.get("password");
  if (typeof password !== "string" || !password) return { issue: "password" };
  if (password.length < 8) return { issue: "short" };
  if (form.get("confirmPassword") !== password) return { issue: "mismatch" };
  const client = await createAuthClient();
  if (!client) return { issue: "unavailable" };
  // Only the session left behind by a valid recovery link (or a signed-in
  // user) may set a new password; an expired link has no session at all.
  const { data: { user } } = await client.auth.getUser();
  if (!user) return { issue: "expired" };
  const { error } = await client.auth.updateUser({ password });
  if (error) return { issue: issueFor(error) };
  redirect("/login?notice=password-reset");
}

export async function logout() {
  const client = await createAuthClient();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) return { failed: true };
  }
  redirect("/login");
}