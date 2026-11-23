export function getSupabaseConfig() {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = process.env;
  const url = NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !URL.canParse(url) || !/^https?:\/\//.test(url) || !key) return null;
  return { url, key };
}

// Only the server reads and writes sessions in this app.
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};
