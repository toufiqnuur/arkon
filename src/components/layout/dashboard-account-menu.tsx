"use client";

import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { useLogout } from "@/features/auth/use-logout";
import { authClient } from "@/lib/auth/auth-client";
import { getInitials } from "@/lib/utils/get-initials";

const menuItemClass =
  "block rounded-md px-4 py-3 text-sm text-ink outline-none data-highlighted:bg-canvas";

export function DashboardAccountMenu() {
  const { data: session, isPending } = authClient.useSession();
  const { isLoggingOut, logoutError, handleLogout } = useLogout();

  if (isPending) {
    return (
      <div
        className="size-10 animate-pulse rounded-full bg-track"
        role="status"
        aria-label="Memuat akun"
      />
    );
  }

  const name = session?.user.name || "Seniman";

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Buka menu akun dashboard"
        className="flex min-h-11 items-center gap-1.5 rounded-pill border border-line bg-surface py-1 pr-2 pl-1 transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
      >
        <Avatar.Root className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-accent font-serif text-sm font-semibold text-accent-contrast">
          {session?.user.image ? (
            <Avatar.Image
              src={session.user.image}
              alt=""
              width={36}
              height={36}
              className="size-full object-cover"
            />
          ) : null}
          <Avatar.Fallback className="flex size-full items-center justify-center">
            {getInitials(name)}
          </Avatar.Fallback>
        </Avatar.Root>

        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="text-ink-muted"
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="z-50 outline-none">
          <Menu.Popup className="w-[min(300px,calc(100vw-32px))] rounded-xl border border-line bg-surface p-3 shadow-float outline-none">
            <div className="mb-2 flex items-center gap-3 rounded-lg bg-canvas p-3">
              <Avatar.Root className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-serif text-base font-semibold text-accent-contrast">
                {session?.user.image ? (
                  <Avatar.Image
                    src={session.user.image}
                    alt=""
                    width={40}
                    height={40}
                    className="size-full object-cover"
                  />
                ) : null}
                <Avatar.Fallback className="flex size-full items-center justify-center">
                  {getInitials(name)}
                </Avatar.Fallback>
              </Avatar.Root>
              <div className="min-w-0">
                <p className="truncate font-serif text-base font-semibold text-ink">{name}</p>
                <p className="font-mono text-[10px] tracking-[0.08em] text-ink-subtle uppercase">
                  Seniman
                </p>
                {session?.user.email ? (
                  <p className="mt-0.5 truncate text-xs text-ink-muted">{session.user.email}</p>
                ) : null}
              </div>
            </div>

            <Menu.Separator className="my-2 h-px bg-line" />

            <Menu.LinkItem
              render={<Link href="/dashboard/profiles" />}
              className={menuItemClass}
              closeOnClick
            >
              Profiles
            </Menu.LinkItem>

            <Menu.Separator className="my-2 h-px bg-line" />

            <Menu.Item
              closeOnClick={false}
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              className="block w-full rounded-md px-4 py-3 text-left text-sm font-semibold text-accent outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-canvas"
            >
              {isLoggingOut ? "Keluar..." : "Keluar"}
            </Menu.Item>

            {logoutError ? (
              <p role="alert" className="px-4 pt-1 pb-2 text-xs text-accent">
                {logoutError}
              </p>
            ) : null}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
