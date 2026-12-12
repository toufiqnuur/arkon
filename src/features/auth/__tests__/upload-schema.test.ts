import { describe, expect, it } from "vitest";

import { MAX_UPLOAD_BYTES, uploadPresignRequestSchema } from "@/lib/storage/schema";

describe("uploadPresignRequestSchema", () => {
  it("menerima gambar dengan ukuran di bawah 2 MB", () => {
    const result = uploadPresignRequestSchema.safeParse({
      purpose: "avatar",
      contentType: "image/jpeg",
      contentLength: MAX_UPLOAD_BYTES,
    });

    expect(result.success).toBe(true);
  });

  it("menolak file yang lebih besar dari 2 MB", () => {
    const result = uploadPresignRequestSchema.safeParse({
      purpose: "avatar",
      contentType: "image/jpeg",
      contentLength: MAX_UPLOAD_BYTES + 1,
    });

    expect(result.success).toBe(false);
  });

  it("menerima purpose logo dan banner artist", () => {
    expect(
      uploadPresignRequestSchema.safeParse({
        purpose: "artist-logo",
        contentType: "image/png",
        contentLength: 100_000,
      }).success,
    ).toBe(true);
    expect(
      uploadPresignRequestSchema.safeParse({
        purpose: "artist-banner",
        contentType: "image/webp",
        contentLength: 100_000,
      }).success,
    ).toBe(true);
  });

  it("hanya menerima MIME gambar yang diizinkan", () => {
    expect(
      uploadPresignRequestSchema.safeParse({
        purpose: "avatar",
        contentType: "image/gif",
        contentLength: 100_000,
      }).success,
    ).toBe(false);
  });
});
