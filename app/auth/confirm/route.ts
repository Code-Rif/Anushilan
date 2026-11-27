import { NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const token = params.get("token_hash");
  const code = params.get("code");
  let destination = "/login?notice=confirmation";
  if (code || (token && params.get("type") === "email")) {
    const client = await createAuthClient();
    if (client) {
      if (code) {
        const { data, error } = await client.auth.exchangeCodeForSession(code);
        if (!error) {
          // The PKCE exchange returns the flow type alongside the session.
          const recovery = "redirectType" in data && data.redirectType === "recovery";
          destination = recovery ? "/dashboard/password" : "/dashboard";
        }
      } else {
        const { error } = await client.auth.verifyOtp({ token_hash: token!, type: "email" });
        if (!error) destination = "/dashboard";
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
