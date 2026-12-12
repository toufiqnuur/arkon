// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const sessionState = vi.hoisted(() => ({
  current: null as null | {
    user: {
      name: string;
      email: string;
      role: "user" | "artist";
      image: string | null;
    };
  },
  isPending: false,
}));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    useSession: () => ({
      data: sessionState.current,
      isPending: sessionState.isPending,
    }),
  },
}));

vi.mock("@/features/auth/use-logout", () => ({
  useLogout: () => ({
    isLoggingOut: false,
    logoutError: null,
    handleLogout: vi.fn(),
  }),
}));

vi.mock("@/components/ui/avatar", () => ({
  Avatar: {
    Root: ({ children }: { children: ReactNode }) => <span>{children}</span>,
    Image: () => null,
    Fallback: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  },
}));

vi.mock("@/components/ui/identity", () => ({
  default: () => <span>arkon</span>,
}));

vi.mock("@/components/ui/menu", () => ({
  Menu: {
    Root: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    Trigger: ({
      children,
      className,
      "aria-label": ariaLabel,
    }: {
      children: ReactNode;
      className?: string;
      "aria-label"?: string;
    }) => (
      <button type="button" aria-label={ariaLabel} className={className}>
        {children}
      </button>
    ),
    Portal: ({ children }: { children: ReactNode }) => <>{children}</>,
    Positioner: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    LinkItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    Separator: () => <hr />,
    Item: ({
      children,
      disabled,
      onClick,
    }: {
      children: ReactNode;
      disabled?: boolean;
      onClick?: () => void;
    }) => (
      <button type="button" disabled={disabled} onClick={onClick}>
        {children}
      </button>
    ),
  },
}));

const { SiteHeaderNav } = await import("@/components/layout/site-header-nav");

afterEach(() => {
  cleanup();
  sessionState.current = null;
  sessionState.isPending = false;
});

describe("AccountMenu", () => {
  it("menampilkan satu hamburger dan menu tamu saat belum login", () => {
    render(<SiteHeaderNav />);

    const guestTrigger = screen.getByRole("button", { name: "Buka menu navigasi" });

    expect(screen.getAllByRole("button", { name: "Buka menu navigasi" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Buka menu akun" })).toBeNull();
    expect(screen.getByRole("link", { name: "Masuk" })).toBeTruthy();
    expect(screen.getAllByText("Jelajahi").length).toBeGreaterThan(0);
    expect(guestTrigger.parentElement?.parentElement?.className).toContain("md:hidden");
  });

  it("menampilkan satu avatar dengan caret dan menu akun saat sudah login", () => {
    sessionState.current = {
      user: {
        name: "Budi Santoso",
        email: "budi@example.com",
        role: "user",
        image: null,
      },
    };

    render(<SiteHeaderNav />);

    const accountTrigger = screen.getByRole("button", { name: "Buka menu akun" });

    expect(screen.getAllByRole("button", { name: "Buka menu akun" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Buka menu navigasi" })).toBeNull();
    expect(accountTrigger.parentElement?.parentElement?.className).not.toContain("md:hidden");
    expect(screen.getByText("Budi Santoso")).toBeTruthy();
    expect(screen.getByText("Profil saya")).toBeTruthy();
    expect(screen.getByText("Ulasan saya")).toBeTruthy();
    expect(screen.getByText("Keluar")).toBeTruthy();
    expect(screen.queryByText("Masuk")).toBeNull();
  });

  it("tidak menampilkan menu ulasan area akun untuk seniman", () => {
    sessionState.current = {
      user: {
        name: "Siti Wulandari",
        email: "siti@example.com",
        role: "artist",
        image: null,
      },
    };

    render(<SiteHeaderNav />);

    expect(screen.getByText("Profil saya")).toBeTruthy();
    expect(screen.queryByText("Ulasan saya")).toBeNull();
    expect(screen.queryByText("Masuk")).toBeNull();
  });
});
