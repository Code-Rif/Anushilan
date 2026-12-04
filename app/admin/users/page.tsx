import { Suspense } from "react";
import { getMyStaffProfile, listUsers } from "@/lib/study/staff";
import RoleSelect from "./role-select";

export const instant = false;

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium" });

async function Users() {
  const [users, me] = await Promise.all([listUsers(), getMyStaffProfile()]);
  if (!users) {
    return (
      <section className="staff-card">
        <p>তথ্য লোড করা যায়নি।</p>
      </section>
    );
  }
  return (
    <>
      <h1 className="staff-h1">ব্যবহারকারী ও রোল</h1>
      <p className="staff-note">
        রোল বদলালেই সেই ব্যবহারকারী পরের লগইনে তার নিজের ইন্টারফেস দেখবেন — শিক্ষার্থী ড্যাশবোর্ডে, ইনস্ট্রাক্টর
        স্টুডিওতে, অ্যাডমিন এই প্যানেলে। নিজের রোল বদলানো যায় না (ভুল করে নিজেকে লক করে ফেলা ঠেকাতে)।
      </p>
      <div className="staff-table-wrap">
        <table className="staff-table">
          <thead>
            <tr>
              <th>ব্যবহারকারী</th>
              <th>রোল</th>
              <th>যোগ দিয়েছেন</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  {user.displayName ?? "—"}
                  {me && user.id === me.id && <span className="staff-note"> (তুমি)</span>}
                </td>
                <td>
                  <RoleSelect userId={user.id} role={user.role} disabled={me?.id === user.id} />
                </td>
                <td>{dateFormat.format(new Date(user.createdAt))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={null}>
      <Users />
    </Suspense>
  );
}
