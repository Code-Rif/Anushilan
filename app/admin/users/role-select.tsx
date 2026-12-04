"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setUserRole } from "@/lib/study/staff-actions";
import type { StaffRole } from "@/lib/study/staff";
import "../../study.css";

export default function RoleSelect({
  userId,
  role,
  disabled,
}: {
  userId: string;
  role: StaffRole;
  disabled: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState<StaffRole>(role);
  const [failed, setFailed] = useState(false);
  return (
    <span className="role-cell">
      <select
        value={value}
        disabled={disabled}
        aria-label="ব্যবহারকারীর রোল"
        onChange={async (event) => {
          const next = event.target.value as StaffRole;
          setValue(next);
          setFailed(false);
          const result = await setUserRole(userId, next);
          if (result.ok) router.refresh();
          else {
            setValue(role);
            setFailed(true);
          }
        }}
      >
        <option value="student">শিক্ষার্থী</option>
        <option value="instructor">ইনস্ট্রাক্টর</option>
        <option value="admin">অ্যাডমিন</option>
      </select>
      {failed && (
        <span className="notice" role="alert">
          বদলানো যায়নি
        </span>
      )}
    </span>
  );
}
