import { NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

// Only a same-site path may steer the post-confirmation redirect, so an
// emailed link can never bounce a freshly signed-in user to an outside site.
function safeNext(params: URLSearchParams): string | null {
  const next = params.get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const token = params.get("token_hash");
  const code = params.get("code");
  const type = params.get("type");
  const next = safeNext(params);
  let destination = "/login?notice=confirmation";
  if (code || (token && (type === "email" || type === "recovery"))) {
    const client = await createAuthClient();
    if (client) {
      const { error } = code
        ? await client.auth.exchangeCodeForSession(code)
        : await client.auth.verifyOtp({ token_hash: token!, type: type === "recovery" ? "recovery" : "email" });
      if (!error) {
        // Signup links carry no `next` and keep landing on the dashboard;
        // recovery links ask for the reset page instead.
        destination = next ?? "/dashboard";
      } else if (next) {
        // A spent recovery link still lands on the reset page, whose own
        // session check shows the expired state and offers a fresh link.
        destination = next;
      }
    } else {
      destination = "/login?notice=unavailable";
    }
  }
  const response = NextResponse.redirect(new URL(destination, request.url), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
