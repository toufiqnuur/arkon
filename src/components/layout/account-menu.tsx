"use client";

import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { useLogout } from "@/features/auth/use-logout";
import { authClient } from "@/lib/auth/auth-client";
import { getInitials } from "@/lib/utils/get-initials";

interface AccountMenuNavigationItem {
  href: string;
  label: string;
}

interface AccountMenuProps {
  navigationItems?: readonly AccountMenuNavigationItem[];
  variant?: "site" | "accounts";
}

const menuItemClass =
  "block rounded-md px-4 py-3.5 text-base text-ink outline-none data-highlighted:bg-canvas";

export function AccountMenu({ navigationItems = [], variant = "site" }: AccountMenuProps) {
  const { data: session, isPending } = authClient.useSession();
  const { isLoggingOut, logoutError, handleLogout } = useLogout();

  if (isPending) {
    return (
      <div className="md:hidden">
        <div
          className="size-11 animate-pulse rounded-full bg-track"
          role="status"
          aria-label="Memuat menu"
        />
      </div>
    );
  }

  const name = session?.user.name || "Pengguna";
  const profileHref = session?.user.role === "artist" ? "/dashboard/profiles" : "/accounts";

  return (
    <div className={session ? undefined : "md:hidden"}>
      <Menu.Root>
        {session ? (
          <Menu.Trigger
            aria-label="Buka menu akun"
            className="group flex min-h-11 items-center gap-1.5 rounded-pill border border-line bg-surface py-1 pr-2 pl-1 transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            <Avatar.Root className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-accent font-serif text-base font-semibold text-accent-contrast">
              {session.user.image ? (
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
        ) : (
          <Menu.Trigger
            aria-label="Buka menu navigasi"
            className="group flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
              className="group-data-popup-open:hidden"
            >
              <path
                d="M3 6h16M3 11h16M3 16h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
              className="hidden group-data-popup-open:block"
            >
              <path
                d="M5 5l12 12M17 5L5 17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </Menu.Trigger>
        )}

        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={8} className="z-50 outline-none">
            <Menu.Popup className="w-[min(320px,calc(100vw-40px))] rounded-xl border border-line bg-surface p-3 shadow-float outline-none">
              {session ? (
                <div className="mb-2 flex items-center gap-3 rounded-lg bg-canvas p-3">
                  <Avatar.Root className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-serif text-base font-semibold text-accent-contrast">
                    {session.user.image ? (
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
                    <p className="truncate font-serif text-[17px] font-semibold text-ink">{name}</p>
                    <p className="font-mono text-xs tracking-wider text-ink-subtle uppercase">
                      {session.user.role === "artist" ? "Seniman" : "Pengunjung"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">{session.user.email}</p>
                  </div>
                </div>
              ) : null}

              {variant === "site" ? (
                <>
                  {navigationItems.map((item) => (
                    <Menu.LinkItem
                      key={item.href}
                      render={<Link href={item.href} />}
                      className={menuItemClass}
                      closeOnClick
                    >
                      {item.label}
                    </Menu.LinkItem>
                  ))}

                  {session?.user.role === "artist" ? (
                    <Menu.LinkItem
                      render={<Link href="/dashboard" />}
                      className={menuItemClass}
                      closeOnClick
                    >
                      Dashboard
                    </Menu.LinkItem>
                  ) : null}

                  {session ? (
                    <Menu.LinkItem
                      render={
                        <Link
                          href={session.user.role === "artist" ? "/dashboard/chat" : "/chats"}
                        />
                      }
                      className={menuItemClass}
                      closeOnClick
                    >
                      Pesan
                    </Menu.LinkItem>
                  ) : null}

                  <Menu.Separator className="my-2 h-px bg-line" />

                  <Menu.LinkItem
                    render={<Link href={profileHref} />}
                    className={menuItemClass}
                    closeOnClick
                  >
                    Profil saya
                  </Menu.LinkItem>
                  {session?.user.role === "user" ? (
                    <Menu.LinkItem
                      render={<Link href="/accounts/reviews" />}
                      className={menuItemClass}
                      closeOnClick
                    >
                      Ulasan saya
                    </Menu.LinkItem>
                  ) : null}
                </>
              ) : null}

              <Menu.Separator className="my-2 h-px bg-line" />

              {session ? (
                <>
                  <Menu.Item
                    closeOnClick={false}
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="block w-full rounded-md px-4 py-3.5 text-left text-base font-semibold text-accent outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-canvas"
                  >
                    {isLoggingOut ? "Keluar..." : "Keluar"}
                  </Menu.Item>

                  {logoutError ? (
                    <p role="alert" className="px-4 pt-1 pb-2 text-xs text-accent">
                      {logoutError}
                    </p>
                  ) : null}
                </>
              ) : (
                <Menu.LinkItem
                  render={<Link href="/login" />}
                  className="block rounded-md border border-line-strong px-4 py-3 text-center text-base font-medium text-ink outline-none data-highlighted:border-accent"
                  closeOnClick
                >
                  Masuk
                </Menu.LinkItem>
              )}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
