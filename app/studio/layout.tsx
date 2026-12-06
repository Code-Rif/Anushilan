import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getMyStaffProfile } from "@/lib/study/staff";
import StaffShell from "../_components/staff-shell";

export const metadata = { title: "স্টুডিও | অনুশীলন" };

async function Guard({ children }: { children: ReactNode }) {
  const me = await getMyStaffProfile();
  if (!me) redirect("/login");
  if (me.role === "student") redirect("/dashboard");
  return (
    <StaffShell
      area="studio"
      displayName={me.displayName ?? me.email}
      roleLabel={me.role === "admin" ? "অ্যাডমিন" : "ইনস্ট্রাক্টর"}
    >
      {children}
    </StaffShell>
  );
}

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
