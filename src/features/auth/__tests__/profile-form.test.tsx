// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/auth/actions", () => ({
  updateProfileAction: async () => ({ ok: false, message: "" }),
}));

vi.mock("@/lib/storage/r2-client", () => ({
  uploadAvatar: async () => ({ key: "avatars/test/file.png" }),
}));

const { ProfileForm } = await import("../components/profile-form");

afterEach(() => {
  cleanup();
});

describe("ProfileForm", () => {
  it("menampilkan nama dan email dari profil", () => {
    render(
      <ProfileForm
        profile={{ user: { name: "Budi Santoso", email: "budi@example.com", image: null } }}
        onCancel={() => {}}
      />,
    );

    expect(screen.getByLabelText("Nama")).toBeTruthy();
    expect(screen.getByLabelText("Email")).toBeTruthy();
    expect((screen.getByLabelText("Nama") as HTMLInputElement).value).toBe("Budi Santoso");
  });

  it("menampilkan aksi batal", () => {
    render(
      <ProfileForm
        profile={{ user: { name: "Budi Santoso", email: "budi@example.com", image: null } }}
        onCancel={() => {}}
      />,
    );

    expect(screen.getByRole("button", { name: "Batal" })).toBeTruthy();
  });
});
