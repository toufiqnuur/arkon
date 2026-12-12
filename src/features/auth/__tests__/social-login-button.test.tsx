// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const signInSocial = vi.hoisted(() => vi.fn());

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    signIn: {
      social: signInSocial,
    },
  },
}));

const { SocialLoginButton } = await import("../components/social-login-button");

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("SocialLoginButton", () => {
  it("memulai login sosial Google", async () => {
    signInSocial.mockResolvedValue({
      data: {
        redirect: true,
        url: "https://accounts.google.com/o/oauth2/v2/auth",
      },
      error: null,
    });

    render(<SocialLoginButton />);

    fireEvent.click(screen.getByRole("button", { name: "Masuk dengan Google" }));

    await waitFor(() => {
      expect(signInSocial).toHaveBeenCalledWith({
        provider: "google",
        callbackURL: "/dashboard",
      });
    });
  });

  it("menampilkan pesan galat ketika Google menolak login", async () => {
    signInSocial.mockResolvedValue({
      data: null,
      error: {
        message: "Access denied",
      },
    });

    render(<SocialLoginButton />);

    fireEvent.click(screen.getByRole("button", { name: "Masuk dengan Google" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Login Google gagal");
  });
});
