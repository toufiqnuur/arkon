// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const signInSocial = vi.hoisted(() => vi.fn());

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    signIn: {
      social: signInSocial,
    },
  },
}));

const { RegisterPanel } = await import("../components/register-pages");

beforeEach(() => {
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
  it("memulai pendaftaran Google menuju onboarding", async () => {
    render(<RegisterPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Daftar dengan Google" }));

    await waitFor(() => {
      expect(signInSocial).toHaveBeenCalledWith({
        provider: "google",
        callbackURL: "/login",
        requestSignUp: true,
        newUserCallbackURL: "/onboarding",
      });
    });
  });
});
