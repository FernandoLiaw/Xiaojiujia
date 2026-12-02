"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import RefreshButton from "@/app/RefreshButton";

const ITEMS = [
  { href: "/admin", label: "HOME", icon: "M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" },
  { href: "/admin/qr", label: "QR CODE", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 19h2M19 14h2" },
  { href: "/admin/history", label: "HISTORY", icon: "M12 7v5l3 2M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4" },
  { href: "/admin/profile", label: "PROFILE", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
];

// Bottom menu + a refresh button pinned to the top-right corner (same spot as the guest page).
export default function AdminNav({ onRefresh }) {
  const path = usePathname();
  return (
    <>
    <RefreshButton
      onRefresh={onRefresh || (() => window.location.reload())}
      style={{ position: "absolute", top: 24, right: 16 }}
    />
    <nav className="bottomnav noprint">
      {ITEMS.map((it) => (
        <Link key={it.href} href={it.href} className={path === it.href ? "active" : ""}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
            <path d={it.icon} />
          </svg>
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
    </>
  );
}
