import { getCurrentUser } from "@/lib/study/data";

// Session probe for the client site shell: the header asks who is signed in
// so it can show লগআউট instead of লগইন. Read-only; never mutates the session.
export async function GET() {
  const user = await getCurrentUser();
  return Response.json(
    { email: user?.email ?? null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
