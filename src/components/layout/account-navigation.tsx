"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AccountNavigationIconGlyph } from "@/components/layout/account-navigation-icon";

const accountNavigationItems = [
  { href: "/accounts", label: "Profil", icon: "profile" },
  { href: "/accounts/reviews", label: "Ulasan", icon: "reviews" },
  { href: "/chats", label: "Pesan", icon: "message" },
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
          {accountNavigationItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                    isActive
                      ? "bg-inverse text-ink-inverse"
                      : "text-ink-muted hover:bg-track hover:text-ink"
                  }`}
                >
                  <AccountNavigationIconGlyph name={item.icon} className="size-5 shrink-0" />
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

export function AccountBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi akun"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto flex w-full max-w-6xl">
        {accountNavigationItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                  isActive ? "text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                <AccountNavigationIconGlyph name={item.icon} className="size-5 shrink-0" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
