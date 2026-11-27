import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieOptions, getSupabaseConfig } from "./config";

export async function createAuthClient({ readOnly = false } = {}) {
  const store = await cookies();
  const config = getSupabaseConfig();
  if (!config) return null;
  return createServerClient(config.url, config.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll(updates) {
        // The proxy persists refreshed cookies before Server Components render.
        if (readOnly) return;
        for (const { name, value, options } of updates) store.set(name, value, options);
      },
    },
  });
}

export async function requireStudent(options = { readOnly: true }) {
  const client = await createAuthClient(options);
  if (!client) redirect("/login");
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email || !user.email_confirmed_at) redirect("/login");
  return { client, userId: user.id, email: user.email };
}
