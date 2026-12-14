import { describe, expect, it } from "vitest";

import {
  artistDirectoryItemSchema,
  artistProfileSchema,
  parseArtistExploreFilters,
} from "@/features/artists/schema/schema";

const artistId = "10000000-0000-4000-8000-000000000002";
const categoryId = "10000000-0000-4000-8000-000000000001";
const serviceId = "20000000-0000-4000-8000-000000000001";
const reviewId = "50000000-0000-4000-8000-000000000001";
const linkId = "10000000-0000-4000-8000-000000000003";

describe("artistDirectoryItemSchema", () => {
  it("accepts a public artist directory item", () => {
    const result = artistDirectoryItemSchema.safeParse({
      id: artistId,
      slug: "siti-wulandari",
      displayName: "Siti Wulandari",
      tagline: "Batik tulis tradisional",
      city: "Yogyakarta",
      region: "DI Yogyakarta",
      category: {
        id: categoryId,
        slug: "kriya-tradisional",
        name: "Batik & Tekstil",
      },
      serviceCount: 3,
      reviewCount: 2,
      averageRating: 5,
    });

    expect(result.success).toBe(true);
  });

  it("rejects an unsafe slug", () => {
    const result = artistDirectoryItemSchema.safeParse({
      id: artistId,
      slug: "Siti Wulandari",
      displayName: "Siti Wulandari",
      tagline: null,
      city: null,
      region: null,
      category: null,
      serviceCount: 0,
      reviewCount: 0,
      averageRating: null,
    });

    expect(result.success).toBe(false);
  });
});

describe("artistProfileSchema", () => {
  it("accepts a profile with services, reviews, and links", () => {
    const result = artistProfileSchema.safeParse({
      id: artistId,
      slug: "siti-wulandari",
      displayName: "Siti Wulandari",
      tagline: "Batik tulis tradisional",
      about: "Perajin batik tulis.",
      logoUrl: null,
      bannerUrl: null,
      city: "Yogyakarta",
      region: "DI Yogyakarta",
      category: {
        id: categoryId,
        slug: "kriya-tradisional",
        name: "Batik & Tekstil",
      },
      services: [
        {
          id: serviceId,
          artistPageId: artistId,
          title: "Jasa Batik Custom",
          description: "Pembuatan batik tulis.",
          priceMin: 350000,
          priceMax: 1500000,
          priceNote: null,
          durationNote: "2–4 minggu",
          status: "active",
          archivedAt: null,
          sortOrder: 1,
          images: [],
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        },
      ],
      reviews: [
        {
          id: reviewId,
          rating: 5,
          comment: "Hasilnya rapi.",
          reply: "Terima kasih atas masukannya.",
          repliedAt: "2026-01-03T00:00:00.000Z",
          createdAt: "2026-01-02T00:00:00.000Z",
          updatedAt: "2026-01-03T00:00:00.000Z",
          reviewerName: "Budi Santoso",
          reviewerRole: "user",
          reviewerIsOwner: false,
        },
      ],
      links: [
        {
          id: linkId,
          artistPageId: artistId,
          type: "social",
          label: "Instagram",
          url: "https://instagram.com/siti-wulandari",
          sortOrder: 1,
        },
      ],
      averageRating: 5,
      viewer: {
        id: "10000000-0000-4000-8000-000000000009",
        isOwner: false,
        hasReviewed: false,
      },
    });

    expect(result.success).toBe(true);
  });
});

describe("parseArtistExploreFilters", () => {
  it("mengambil kata kunci dan provinsi dari query param", () => {
    expect(
      parseArtistExploreFilters({
        q: "  batik  ",
        provinsi: "Daerah Istimewa Yogyakarta",
      }),
    ).toEqual({
      query: "batik",
      province: "Daerah Istimewa Yogyakarta",
      category: "",
      page: 1,
    });
  });

  it("mengambil kategori dari query param", () => {
    expect(parseArtistExploreFilters({ kategori: "kriya-tradisional" })).toEqual({
      query: "",
      province: "",
      category: "kriya-tradisional",
      page: 1,
    });
  });

  it("mengembalikan filter kosong saat param tidak ada", () => {
    expect(parseArtistExploreFilters({})).toEqual({
      query: "",
      province: "",
      category: "",
      page: 1,
    });
  });

  it("mengabaikan param yang bukan string", () => {
    expect(parseArtistExploreFilters({ q: ["batik", "tenun"], provinsi: "Yogyakarta" })).toEqual({
      query: "",
      province: "Yogyakarta",
      category: "",
      page: 1,
    });
  });

  it("mengembalikan filter kosong saat nilai param terlalu panjang", () => {
    expect(parseArtistExploreFilters({ q: "a".repeat(200) })).toEqual({
      query: "",
      province: "",
      category: "",
      page: 1,
    });
  });
});

describe("parseArtistExploreFilters dengan halaman", () => {
  it("mengambil nomor halaman dari query param", () => {
    expect(parseArtistExploreFilters({ page: "3" }).page).toBe(3);
  });

  it("mengembalikan halaman pertama saat param tidak valid", () => {
    expect(parseArtistExploreFilters({ page: "abc" }).page).toBe(1);
    expect(parseArtistExploreFilters({ page: "0" }).page).toBe(1);
    expect(parseArtistExploreFilters({ page: "-2" }).page).toBe(1);
    expect(parseArtistExploreFilters({}).page).toBe(1);
  });

  it("mempertahankan filter lain saat nomor halaman tidak valid", () => {
    expect(parseArtistExploreFilters({ q: "batik", page: "xyz" })).toEqual({
      query: "batik",
      province: "",
      category: "",
      page: 1,
    });
  });
});
