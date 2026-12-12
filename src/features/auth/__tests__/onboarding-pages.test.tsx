// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const selectAccountRoleAction = vi.hoisted(() => vi.fn());

vi.mock("@/features/auth/actions", () => ({
  selectAccountRoleAction,
}));

const { OnboardingPanel } = await import("../components/onboarding-pages");

beforeEach(() => {
  selectAccountRoleAction.mockResolvedValue({
    ok: true,
    message: "",
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("OnboardingPanel", () => {
  it("menyimpan pilihan akun sebagai seniman", async () => {
    render(<OnboardingPanel />);

    fireEvent.click(screen.getByRole("button", { name: /Saya adalah seniman/ }));

    await waitFor(() => {
      expect(selectAccountRoleAction).toHaveBeenCalledTimes(1);
    });

    const formData = selectAccountRoleAction.mock.calls[0]?.[1] as FormData;
    expect(formData.get("role")).toBe("artist");
  });

  it("menyimpan pilihan akun sebagai pengguna", async () => {
    render(<OnboardingPanel />);

    fireEvent.click(screen.getByRole("button", { name: /Saya adalah pengguna/ }));

    await waitFor(() => {
      expect(selectAccountRoleAction).toHaveBeenCalledTimes(1);
    });

    const formData = selectAccountRoleAction.mock.calls[0]?.[1] as FormData;
    expect(formData.get("role")).toBe("user");
  });
});
