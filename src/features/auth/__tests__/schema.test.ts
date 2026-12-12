import { describe, expect, it } from "vitest";

import {
  dashboardProfileSchema,
  profileUpdateSchema,
  registerSchema,
  userRoleSchema,
} from "../schema";

describe("registerSchema", () => {
  it("menerima data registrasi yang valid", () => {
    const result = registerSchema.safeParse({
      name: "Siti Wulandari",
      email: "siti@example.com",
      password: "Password123!",
    });

    expect(result.success).toBe(true);
  });

  it("menolak password yang terlalu pendek", () => {
    const result = registerSchema.safeParse({
      name: "Siti Wulandari",
      email: "siti@example.com",
      password: "pendek",
    });

    expect(result.success).toBe(false);
  });

  it("menolak email yang tidak valid", () => {
    const result = registerSchema.safeParse({
      name: "Siti Wulandari",
      email: "bukan-email",
      password: "Password123!",
    });

    expect(result.success).toBe(false);
  });
});

describe("userRoleSchema", () => {
  it("hanya menerima role user, artist, atau kosong", () => {
    expect(userRoleSchema.safeParse("user").success).toBe(true);
    expect(userRoleSchema.safeParse("artist").success).toBe(true);
    expect(userRoleSchema.safeParse(null).success).toBe(true);
    expect(userRoleSchema.safeParse("admin").success).toBe(false);
  });
});

describe("profileUpdateSchema", () => {
  it("menerima aksi mempertahankan avatar", () => {
    const result = profileUpdateSchema.safeParse({
      name: "Siti Wulandari",
      avatar: { action: "keep" },
    });

    expect(result.success).toBe(true);
  });

  it("menerima key avatar milik pengguna", () => {
    const result = profileUpdateSchema.safeParse({
      name: "Siti Wulandari",
      avatar: {
        action: "upload",
        key: "avatars/10000000-0000-4000-8000-000000000001/20000000-0000-4000-8000-000000000001.png",
      },
    });

    expect(result.success).toBe(true);
  });

  it("menolak key avatar yang tidak valid", () => {
    const result = profileUpdateSchema.safeParse({
      name: "Siti Wulandari",
      avatar: {
        action: "upload",
        key: "avatars/other-user/file.png",
      },
    });

    expect(result.success).toBe(false);
  });
});

describe("dashboardProfileSchema", () => {
  it("menerima profil dashboard yang valid", () => {
    const result = dashboardProfileSchema.safeParse({
      user: {
        id: "10000000-0000-4000-8000-000000000001",
        name: "Siti Wulandari",
        email: "seniman@arkon.local",
        emailVerified: false,
        image: null,
        role: "artist",
        createdAt: "2026-12-05T00:00:00.000Z",
      },
      providers: ["credential"],
      artistPage: {
        id: "20000000-0000-4000-8000-000000000001",
        slug: "siti-wulandari",
        displayName: "Siti Wulandari",
        isPublished: true,
      },
    });

    expect(result.success).toBe(true);
  });
});
