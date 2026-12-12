// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.hoisted(() => vi.fn());
const signInSocial = vi.hoisted(() => vi.fn());
const searchParams = vi.hoisted(() => new URLSearchParams("role=artist"));

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    signIn: {
      social: signInSocial,
    },
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/auth/register",
  useRouter: () => ({ replace }),
  useSearchParams: () => searchParams,
}));

const { RegisterPanel } = await import("../components/register-pages");

beforeEach(() => {
  searchParams.set("role", "artist");
  signInSocial.mockResolvedValue({
    data: {
      redirect: true,
      url: "https://accounts.google.com/o/oauth2/v2/auth",
    },
    error: null,
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("RegisterPanel", () => {
  it("mendaftarkan akun seniman melalui Google", async () => {
    render(<RegisterPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Daftar dengan Google" }));

    await waitFor(() => {
      expect(signInSocial).toHaveBeenCalledWith({
        provider: "google",
        callbackURL: "/dashboard",
        requestSignUp: true,
        additionalData: { role: "artist" },
      });
    });
  });

  it("mendaftarkan akun pengguna melalui Google", async () => {
    searchParams.set("role", "user");
    render(<RegisterPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Daftar dengan Google" }));

    await waitFor(() => {
      expect(signInSocial).toHaveBeenCalledWith({
        provider: "google",
        callbackURL: "/",
        requestSignUp: true,
        additionalData: { role: "user" },
      });
    });
  });

  it("mengubah pilihan role melalui URL", () => {
    render(<RegisterPanel />);

    fireEvent.click(screen.getByRole("radio", { name: /Pengguna/ }));

    expect(replace).toHaveBeenCalledWith("/auth/register?role=user", { scroll: false });
  });
});
