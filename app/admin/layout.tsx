import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getMyStaffProfile } from "@/lib/study/staff";
import StaffShell from "../_components/staff-shell";

export const metadata = { title: "অ্যাডমিন | অনুশীলন" };

async function Guard({ children }: { children: ReactNode }) {
  const me = await getMyStaffProfile();
  if (!me) redirect("/login");
  if (me.role !== "admin") redirect("/dashboard");
  return (
    <StaffShell area="admin" displayName={me.displayName ?? me.email} roleLabel="অ্যাডমিন">
      {children}
    </StaffShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
