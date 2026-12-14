import { describe, expect, it } from "vitest";

import { createPublicReviewSchema, replyReviewSchema, reviewInsertSchema } from "../schema/schema";

const validReview = {
  artistPageId: "10000000-0000-4000-8000-000000000001",
  userId: "10000000-0000-4000-8000-000000000002",
  rating: 5,
  comment: "Karya yang bagus.",
};

describe("reviewInsertSchema", () => {
  it("menerima rating integer dari 1 sampai 5", () => {
    expect(reviewInsertSchema.safeParse(validReview).success).toBe(true);
    expect(reviewInsertSchema.safeParse({ ...validReview, rating: 1 }).success).toBe(true);
  });

  it("menolak rating di bawah 1", () => {
    expect(reviewInsertSchema.safeParse({ ...validReview, rating: 0 }).success).toBe(false);
  });

  it("menolak rating di atas 5", () => {
    expect(reviewInsertSchema.safeParse({ ...validReview, rating: 6 }).success).toBe(false);
  });

  it("menolak rating pecahan", () => {
    expect(reviewInsertSchema.safeParse({ ...validReview, rating: 3.5 }).success).toBe(false);
  });
});

describe("createPublicReviewSchema", () => {
  it("menerima ulasan dengan rating dan komentar", () => {
    const result = createPublicReviewSchema.safeParse({
      rating: 4,
      comment: "Karya bagus, pengerjaan rapi.",
    });

    expect(result.success).toBe(true);
  });

  it("mengubah komentar kosong menjadi null", () => {
    const result = createPublicReviewSchema.parse({
      rating: 5,
      comment: "   ",
    });

    expect(result.comment).toBeNull();
  });

  it("menolak rating di luar 1 sampai 5", () => {
    expect(createPublicReviewSchema.safeParse({ rating: 0, comment: null }).success).toBe(false);
    expect(createPublicReviewSchema.safeParse({ rating: 6, comment: null }).success).toBe(false);
  });

  it("menolak field tambahan yang tidak dikenal", () => {
    expect(
      createPublicReviewSchema.safeParse({
        rating: 5,
        comment: null,
        reply: "balasan palsu",
      }).success,
    ).toBe(false);
  });
});

describe("replyReviewSchema", () => {
  it("menerima balasan dan mengubah balasan kosong menjadi null", () => {
    expect(replyReviewSchema.safeParse({ reply: "Terima kasih." }).success).toBe(true);
    expect(replyReviewSchema.parse({ reply: "  " }).reply).toBeNull();
  });

  it("menolak balasan yang terlalu panjang", () => {
    expect(replyReviewSchema.safeParse({ reply: "a".repeat(1001) }).success).toBe(false);
  });
});
