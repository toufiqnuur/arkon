import { describe, expect, it } from "vitest";

import { getArtToneClass, getArtToneClassByIndex } from "@/features/artists/lib/art-tone";

describe("getArtToneClassByIndex", () => {
  it("memulihkan warna berdasarkan urutan", () => {
    expect(getArtToneClassByIndex(0)).toBe("bg-art-clay");
    expect(getArtToneClassByIndex(1)).toBe("bg-art-olive");
    expect(getArtToneClassByIndex(6)).toBe("bg-art-moss");
    expect(getArtToneClassByIndex(7)).toBe("bg-art-clay");
  });

  it("mengembalikan warna cadangan untuk indeks negatif", () => {
    expect(getArtToneClassByIndex(-1)).toBe("bg-art-clay");
  });
});

describe("getArtToneClass", () => {
  it("stabil untuk seed yang sama", () => {
    expect(getArtToneClass("siti-wulandari")).toBe(getArtToneClass("siti-wulandari"));
  });

  it("memakai palet artwork yang tersedia", () => {
    const tones = new Set([
      "bg-art-clay",
      "bg-art-olive",
      "bg-art-terracotta",
      "bg-art-umber",
      "bg-art-ochre",
      "bg-art-sage",
      "bg-art-moss",
    ]);

    for (const seed of ["siti-wulandari", "agus-pratama", "yanto", "surya"]) {
      expect(tones.has(getArtToneClass(seed))).toBe(true);
    }
  });
});
