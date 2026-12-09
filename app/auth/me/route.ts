import { getCurrentUser } from "@/lib/study/data";
import { getMyStaffProfile, type StaffRole } from "@/lib/study/staff";

// Session probe for the client site shell: the header asks who is signed in
// so it can show লগআউট instead of লগইন, plus a link back to the staff area
// for admins/instructors. Read-only; never mutates the session.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json(
      { email: null, role: null },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const profile = await getMyStaffProfile();
  const role: StaffRole = profile?.role ?? "student";
  return Response.json(
    { email: user.email, role },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
