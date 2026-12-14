import { describe, expect, it } from "vitest";

import { dashboardOverviewSchema, updateArtistPageSchema } from "../schema/dashboard-schema";

const validService = {
  id: "20000000-0000-4000-8000-000000000001",
  title: "Jasa Batik Custom",
  status: "active",
  priceMin: 350000,
  priceMax: 1500000,
  priceNote: null,
  updatedAt: "2026-12-04T13:41:14.729Z",
};

const validOverview = {
  artist: {
    id: "10000000-0000-4000-8000-000000000002",
    slug: "siti-wulandari",
    displayName: "Siti Wulandari",
  },
  totals: {
    activeServices: 2,
    reviews: 1,
  },
  latestServices: [validService],
};

describe("updateArtistPageSchema", () => {
  const validInput = {
    slug: "siti-wulandari",
    displayName: "Siti Wulandari",
    tagline: "Batik tulis dan pewarna alami",
    about: "Berpengalaman lebih dari sepuluh tahun.",
    logoKey: null,
    bannerKey: null,
    categoryId: "30000000-0000-4000-8000-000000000001",
    city: "Yogyakarta",
    region: "DIY",
    isPublished: true,
  };

  it("menerima data halaman artist yang valid", () => {
    expect(updateArtistPageSchema.safeParse(validInput).success).toBe(true);
  });

  it("mengubah string kosong menjadi null", () => {
    const result = updateArtistPageSchema.parse({
      ...validInput,
      tagline: "",
      about: "",
      categoryId: "",
      city: "",
      region: "",
    });

    expect(result.tagline).toBeNull();
    expect(result.about).toBeNull();
    expect(result.categoryId).toBeNull();
    expect(result.city).toBeNull();
    expect(result.region).toBeNull();
  });

  it("menolak slug yang tidak aman", () => {
    expect(
      updateArtistPageSchema.safeParse({
        ...validInput,
        slug: "Siti Wulandari",
      }).success,
    ).toBe(false);
  });
});

describe("dashboardOverviewSchema", () => {
  it("menerima ringkasan dashboard yang valid", () => {
    expect(dashboardOverviewSchema.safeParse(validOverview).success).toBe(true);
  });

  it("menolak status layanan yang tidak dikenal", () => {
    const result = dashboardOverviewSchema.safeParse({
      ...validOverview,
      latestServices: [
        {
          ...validService,
          status: "archived",
        },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("menerima dashboard tanpa halaman artist", () => {
    const result = dashboardOverviewSchema.safeParse({
      artist: null,
      totals: {
        activeServices: 0,
        reviews: 0,
      },
      latestServices: [],
    });

    expect(result.success).toBe(true);
  });
});
