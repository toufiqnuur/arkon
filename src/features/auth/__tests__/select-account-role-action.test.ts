import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.hoisted(() => vi.fn());
const redirect = vi.hoisted(() =>
  vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
);
const set = vi.hoisted(() => vi.fn());
const update = vi.hoisted(() => vi.fn());
const where = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));

vi.mock("@/lib/auth/guards", () => ({
  getSession,
}));

vi.mock("@/lib/db/client", () => ({
  db: { update },
}));

vi.mock("@/lib/auth/auth", () => ({
  auth: {
    api: {
      signOut: vi.fn(),
      updateUser: vi.fn(),
    },
  },
}));

vi.mock("@/lib/storage/r2-server", () => ({
  buildStoragePublicUrl: vi.fn(),
  deleteStorageObject: vi.fn(),
  getManagedAvatarKey: vi.fn(),
  getStorageObjectMetadata: vi.fn(),
  isOwnedAvatarKey: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect,
}));

const { selectAccountRoleAction } = await import("../actions");

beforeEach(() => {
  getSession.mockResolvedValue({
    user: {
      id: "10000000-0000-4000-8000-000000000001",
      role: null,
    },
  });
  set.mockReturnValue({ where });
  update.mockReturnValue({ set });
  where.mockClear();
});

describe("selectAccountRoleAction", () => {
  it("menyimpan role seniman dan mengarahkan ke panggung", async () => {
    const formData = new FormData();
    formData.set("role", "artist");

    await expect(selectAccountRoleAction({ ok: false, message: "" }, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard/panggung",
    );

    expect(set).toHaveBeenCalledWith({ role: "artist" });
    expect(where).toHaveBeenCalledTimes(1);
  });

  it("menyimpan role pengguna dan mengarahkan ke explore", async () => {
    const formData = new FormData();
    formData.set("role", "user");

    await expect(selectAccountRoleAction({ ok: false, message: "" }, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/explore",
    );

    expect(set).toHaveBeenCalledWith({ role: "user" });
  });

  it("menolak role yang tidak valid", async () => {
    const formData = new FormData();
    formData.set("role", "admin");

    const result = await selectAccountRoleAction({ ok: false, message: "" }, formData);

    expect(result.ok).toBe(false);
    expect(update).not.toHaveBeenCalled();
  });
});
