import { describe, expect, it } from "vitest";

import {
  clampImageOffset,
  constrainImageTransform,
  getImageCoverScale,
} from "@/lib/utils/image-crop";

describe("image crop helpers", () => {
  it("menghitung skala cover untuk gambar persegi", () => {
    expect(getImageCoverScale({ width: 1000, height: 1000 }, 512)).toBe(0.512);
  });

  it("menghitung skala cover untuk gambar lanskap", () => {
    expect(getImageCoverScale({ width: 1600, height: 800 }, 512)).toBe(0.64);
  });

  it("membatasi offset agar gambar tetap menutupi canvas", () => {
    expect(clampImageOffset(200, 1024, 512)).toBe(200);
    expect(clampImageOffset(-200, 1024, 512)).toBe(-200);
    expect(clampImageOffset(500, 1024, 512)).toBe(256);
  });

  it("membatasi transform setelah zoom berubah", () => {
    const result = constrainImageTransform(
      { zoom: 2, offsetX: 1000, offsetY: -1000 },
      { width: 1000, height: 1000 },
      512,
    );

    expect(result.offsetX).toBe(256);
    expect(result.offsetY).toBe(-256);
  });
});
