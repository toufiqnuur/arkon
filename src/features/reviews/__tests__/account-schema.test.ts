import { describe, expect, it } from "vitest";

import { accountReviewSchema, accountReviewsDataSchema } from "../schema/account-schema";

const validReview = {
  id: "8f2c1d4e-5b6a-4c7d-8e9f-0a1b2c3d4e5f",
  rating: 5,
  comment: "Motifnya presisi.",
  reply: null,
  repliedAt: null,
  createdAt: "2026-01-01T10:00:00.000Z",
  artist: {
    id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
    slug: "siti-wulandari",
    displayName: "Siti Wulandari",
  },
};

describe("accountReviewSchema", () => {
  it("menerima ulasan lengkap beserta halaman seniman", () => {
    expect(accountReviewSchema.parse(validReview)).toEqual(validReview);
  });

  it("menerima ulasan tanpa komentar dan balasan", () => {
    const parsed = accountReviewSchema.parse({
      ...validReview,
      comment: null,
      reply: null,
    });

    expect(parsed.comment).toBeNull();
    expect(parsed.reply).toBeNull();
  });

  it("menolak rating di luar rentang 1 sampai 5", () => {
    expect(() => accountReviewSchema.parse({ ...validReview, rating: 0 })).toThrow();
    expect(() => accountReviewSchema.parse({ ...validReview, rating: 6 })).toThrow();
  });

  it("menolak ulasan tanpa data seniman", () => {
    expect(() => accountReviewSchema.parse({ ...validReview, artist: undefined })).toThrow();
  });
});

describe("accountReviewsDataSchema", () => {
  it("menerima daftar ulasan kosong", () => {
    expect(accountReviewsDataSchema.parse({ reviews: [] })).toEqual({ reviews: [] });
  });

  it("menolak daftar ulasan yang bukan array", () => {
    expect(() => accountReviewsDataSchema.parse({ reviews: "bukan array" })).toThrow();
  });
});
