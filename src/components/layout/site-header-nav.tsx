"use client";

import Link from "next/link";

import { AccountMenu } from "@/components/layout/account-menu";
import Identity from "@/components/ui/identity";
import { authClient } from "@/lib/auth/auth-client";

const navigationItems = [{ href: "/explore", label: "Jelajahi" }] as const;

const navigationLinkClass =
  "rounded-pill px-4 py-2.5 text-[15px] text-ink transition-colors hover:bg-ink/8";

export function SiteHeaderNav() {
  const { data: session } = authClient.useSession();

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex flex-wrap items-center justify-between gap-3 py-6"
    >
      <Link href="/" className="rounded-pill">
        <Identity />
      </Link>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-1 md:flex">
          {navigationItems.map((item) => (
            <Link key={item.href} href={item.href} className={navigationLinkClass}>
              {item.label}
            </Link>
          ))}

          {session ? (
            <>
              <Link
                href={session.user.role === "artist" ? "/dashboard/chat" : "/pesan"}
                className={navigationLinkClass}
              >
                Pesan
              </Link>
              {session.user.role === "artist" ? (
                <Link href="/dashboard" className={navigationLinkClass}>
                  Dashboard
                </Link>
              ) : null}
            </>
          ) : (
            <Link
              href="/auth/login"
              className="rounded-pill bg-inverse px-4 py-2.5 text-[15px] text-ink-inverse transition-colors hover:bg-inverse/80"
            >
              Masuk
            </Link>
          )}
        </div>
        <AccountMenu navigationItems={navigationItems} />
      </div>
    </nav>
  );
}
