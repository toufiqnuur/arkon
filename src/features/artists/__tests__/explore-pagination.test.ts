import { describe, expect, it } from "vitest";

import { buildExploreHref, buildPageItems } from "@/features/artists/components/explore-pagination";

const filters = { query: "batik", province: "Bali", category: "kriya-tradisional", page: 1 };

describe("buildExploreHref", () => {
  it("menyimpan kata kunci, provinsi, dan kategori pada query param", () => {
    expect(buildExploreHref(filters, 1)).toBe(
      "/explore?q=batik&provinsi=Bali&kategori=kriya-tradisional",
    );
  });

  it("menambahkan nomor halaman untuk halaman selain pertama", () => {
    expect(buildExploreHref(filters, 3)).toBe(
      "/explore?q=batik&provinsi=Bali&kategori=kriya-tradisional&page=3",
    );
  });

  it("menghapus param kosong", () => {
    expect(buildExploreHref({ query: "", province: "", category: "", page: 1 }, 1)).toBe(
      "/explore",
    );
  });

  it("menghapus nomor halaman pada halaman pertama", () => {
    expect(buildExploreHref({ query: "", province: "Bali", category: "", page: 4 }, 1)).toBe(
      "/explore?provinsi=Bali",
    );
  });

  it("mempertahankan kategori tanpa provinsi", () => {
    expect(buildExploreHref({ query: "", province: "", category: "logam", page: 2 }, 2)).toBe(
      "/explore?kategori=logam&page=2",
    );
  });
});

describe("buildPageItems", () => {
  it("menampilkan semua nomor halaman jika jumlahnya sedikit", () => {
    expect(buildPageItems(1, 3)).toEqual([1, 2, 3]);
  });

  it("menampilkan seluruh nomor halaman jika maksimal tujuh halaman", () => {
    expect(buildPageItems(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("menampilkan elipsis saat jumlah halaman banyak", () => {
    expect(buildPageItems(5, 10)).toEqual([1, "gap", 4, 5, 6, "gap", 10]);
  });

  it("menampilkan elipsis di awal saat berada di halaman terakhir", () => {
    expect(buildPageItems(10, 10)).toEqual([1, "gap", 9, 10]);
  });
});
