"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { href: "/accounts", label: "Profil" },
  { href: "/accounts/reviews", label: "Ulasan" },
  { href: "/chats", label: "Pesan" },
] as const;

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="rounded-xl border border-line bg-surface p-3">
      <div className="mb-3 px-3 pt-2">
        <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">Akun Saya</p>
      </div>

      <nav aria-label="Navigasi akun">
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-inverse text-ink-inverse"
                      : "text-ink-muted hover:bg-track hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
