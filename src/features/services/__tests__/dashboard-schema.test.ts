import { describe, expect, it } from "vitest";

import {
  createServiceSchema,
  dashboardServiceFilterSchema,
  dashboardServicesDataSchema,
  updateServiceArchiveSchema,
  updateServiceImagesSchema,
  updateServiceSchema,
} from "../schema/dashboard-schema";

const validService = {
  id: "60000000-0000-4000-8000-000000000001",
  title: "Batik Tulis Premium",
  description: "Pembuatan batik tulis dengan motif pilihan.",
  priceMin: 350_000,
  priceMax: 750_000,
  priceNote: null,
  durationNote: "3–5 hari",
  status: "active" as const,
  archivedAt: null,
  sortOrder: 0,
  imageCount: 2,
  images: [
    {
      id: "70000000-0000-4000-8000-000000000001",
      imageKey:
        "services/60000000-0000-4000-8000-000000000001/images/80000000-0000-4000-8000-000000000001.webp",
      imageUrl: "http://localhost:9000/artist-media/services/example.webp",
      sortOrder: 0,
    },
  ],
  createdAt: "2026-12-05T00:00:00.000Z",
  updatedAt: "2026-12-06T00:00:00.000Z",
};

const validServiceInput = {
  title: "Batik Tulis Premium",
  description: "Pembuatan batik tulis dengan motif pilihan.",
  priceMin: 350_000,
  priceMax: 750_000,
  priceNote: null,
  durationNote: "3–5 hari",
  status: "active" as const,
  sortOrder: 0,
};

describe("dashboardServiceFilterSchema", () => {
  it("menerima seluruh filter layanan", () => {
    expect(dashboardServiceFilterSchema.safeParse("all").success).toBe(true);
    expect(dashboardServiceFilterSchema.safeParse("active").success).toBe(true);
    expect(dashboardServiceFilterSchema.safeParse("draft").success).toBe(true);
    expect(dashboardServiceFilterSchema.safeParse("archived").success).toBe(true);
  });

  it("menolak filter yang tidak dikenal", () => {
    expect(dashboardServiceFilterSchema.safeParse("published").success).toBe(false);
  });
});

describe("dashboardServicesDataSchema", () => {
  it("menerima daftar layanan dashboard yang valid", () => {
    const result = dashboardServicesDataSchema.safeParse({
      artist: {
        id: "20000000-0000-4000-8000-000000000001",
        displayName: "Siti Wulandari",
      },
      totals: {
        all: 1,
        active: 1,
        draft: 0,
        archived: 0,
      },
      services: [validService],
    });

    expect(result.success).toBe(true);
  });
});

describe("createServiceSchema", () => {
  it("menerima data layanan yang valid", () => {
    expect(createServiceSchema.safeParse(validServiceInput).success).toBe(true);
  });

  it("menerima layanan tanpa harga dan catatan", () => {
    const result = createServiceSchema.safeParse({
      ...validServiceInput,
      priceMin: null,
      priceMax: null,
      priceNote: null,
      durationNote: null,
    });

    expect(result.success).toBe(true);
  });

  it("menolak harga minimum lebih besar dari harga maksimum", () => {
    const result = createServiceSchema.safeParse({
      ...validServiceInput,
      priceMin: 900_000,
      priceMax: 100_000,
    });

    expect(result.success).toBe(false);
  });

  it("menolak nama layanan terlalu pendek", () => {
    expect(
      createServiceSchema.safeParse({
        ...validServiceInput,
        title: "ab",
      }).success,
    ).toBe(false);
  });

  it("menolak field tambahan yang tidak dikenal", () => {
    expect(
      createServiceSchema.safeParse({
        ...validServiceInput,
        archivedAt: null,
      }).success,
    ).toBe(false);
  });
});

describe("updateServiceSchema", () => {
  it("menerima data layanan untuk pembaruan", () => {
    expect(updateServiceSchema.safeParse(validServiceInput).success).toBe(true);
  });
});

describe("updateServiceImagesSchema", () => {
  it("menerima daftar key gambar milik layanan", () => {
    const result = updateServiceImagesSchema.safeParse({
      imageKeys: [
        "services/60000000-0000-4000-8000-000000000001/images/80000000-0000-4000-8000-000000000001.webp",
      ],
    });

    expect(result.success).toBe(true);
  });

  it("menerima key dengan format valid (kepemilikan dicek di server)", () => {
    const result = updateServiceImagesSchema.safeParse({
      imageKeys: [
        "services/60000000-0000-4000-8000-000000000009/images/80000000-0000-4000-8000-000000000001.webp",
      ],
    });

    expect(result.success).toBe(true);
  });

  it("menolak key gambar yang tidak valid", () => {
    expect(updateServiceImagesSchema.safeParse({ imageKeys: ["../../etc/passwd"] }).success).toBe(
      false,
    );
  });
});

describe("updateServiceArchiveSchema", () => {
  it("menerima aksi arsip dan pulihkan", () => {
    expect(updateServiceArchiveSchema.safeParse({ action: "archive" }).success).toBe(true);
    expect(updateServiceArchiveSchema.safeParse({ action: "restore" }).success).toBe(true);
  });

  it("menolak aksi lain", () => {
    expect(updateServiceArchiveSchema.safeParse({ action: "delete" }).success).toBe(false);
  });
});
