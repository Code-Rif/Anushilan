"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { IconBook, IconChart, IconCheck, IconLayers, IconNotebook, IconTarget } from "./icons";
import "../study.css";

export default function StaffShell({
  area,
  displayName,
  roleLabel,
  children,
}: {
  area: "admin" | "studio";
  displayName: string;
  roleLabel: string;
  children: ReactNode;
}) {
  const path = usePathname();
  const adminLinks = [
    { href: "/admin", label: "ওভারভিউ", icon: IconChart, exact: true },
    { href: "/admin/approvals", label: "অনুমোদনের সারি", icon: IconCheck, exact: false },
    { href: "/admin/questions", label: "প্রশ্ন ব্যাংক", icon: IconNotebook, exact: false },
    { href: "/admin/users", label: "ব্যবহারকারী ও রোল", icon: IconBook, exact: false },
    { href: "/admin/audit", label: "অডিট লগ", icon: IconLayers, exact: false },
    { href: "/studio/new", label: "নতুন প্রশ্ন তৈরি", icon: IconTarget, exact: false },
  ];
  const studioLinks = [
    { href: "/studio", label: "আমার প্রশ্নসমূহ", icon: IconNotebook, exact: true },
    { href: "/studio/new", label: "নতুন প্রশ্ন", icon: IconTarget, exact: false },
  ];
  const links = area === "admin" ? adminLinks : studioLinks;
  return (
    <div className="frame staff-shell">
      <aside className="staff-side">
        <div className="staff-who">
          <strong>{area === "admin" ? "অ্যাডমিন প্যানেল" : "ইনস্ট্রাক্টর স্টুডিও"}</strong>
          <span>
            {displayName} · {roleLabel}
          </span>
        </div>
        <nav className="staff-nav" aria-label={area === "admin" ? "অ্যাডমিন মেনু" : "স্টুডিও মেনু"}>
          {links.map((link) => {
            const Icon = link.icon;
            const active = link.exact ? path === link.href : path.startsWith(link.href);
            return (
              <Link key={link.href} href={link.href} className={active ? "on" : undefined} prefetch={false}>
                <Icon /> {link.label}
              </Link>
            );
          })}
        </nav>
        <Link href="/dashboard" className="staff-back">
          <IconLayers /> শিক্ষার্থী ভিউতে ফিরে যাও
        </Link>
      </aside>
      <div className="staff-main">{children}</div>
    </div>
  );
}
