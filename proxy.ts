import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { cookieOptions, getSupabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const callback = request.nextUrl.clone();
    callback.pathname = "/auth/confirm";
    return NextResponse.rewrite(callback);
  }
  const config = getSupabaseConfig();
  const login = NextResponse.redirect(new URL("/login", request.url));
  login.headers.set("Cache-Control", "private, no-store");
  if (!config) return login;

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(updates, headers) {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const target of [response, login]) {
          for (const { name, value, options } of updates) target.cookies.set(name, value, options);
          for (const [name, value] of Object.entries(headers)) target.headers.set(name, value);
        }
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) return login;
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/studio/:path*",
    "/notebook",
    "/quiz/notebook",
    { source: "/", has: [{ type: "query", key: "code" }] },
    { source: "/", has: [{ type: "query", key: "error" }] },
  ],
};
