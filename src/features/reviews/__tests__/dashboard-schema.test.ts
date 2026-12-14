import { describe, expect, it } from "vitest";

import { dashboardReviewsDataSchema } from "../schema/dashboard-schema";

const validReview = {
  id: "40000000-0000-4000-8000-000000000001",
  rating: 5,
  comment: "Karya sangatyip.",
  reviewerName: "Pelanggan Satu",
  createdAt: "2026-12-04T13:41:14.729Z",
};

const validReviewsData = {
  artist: {
    id: "10000000-0000-4000-8000-000000000002",
    slug: "siti-wulandari",
    displayName: "Siti Wulandari",
  },
  summary: {
    total: 2,
    averageRating: 4.5,
    withComment: 2,
    distribution: {
      five: 1,
      four: 1,
      three: 0,
      two: 0,
      one: 0,
    },
  },
  reviews: [
    validReview,
    {
      id: "40000000-0000-4000-8000-000000000002",
      rating: 4,
      comment: null,
      reviewerName: "Pelanggan Dua",
      createdAt: "2026-12-03T13:41:14.729Z",
    },
  ],
};

describe("dashboardReviewsDataSchema", () => {
  it("menerima data ulasan dashboard yang valid", () => {
    expect(dashboardReviewsDataSchema.safeParse(validReviewsData).success).toBe(true);
  });

  it("menolak rating di luar 1 sampai 5", () => {
    const result = dashboardReviewsDataSchema.safeParse({
      ...validReviewsData,
      reviews: [
        {
          ...validReview,
          rating: 6,
        },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("menerima dashboard tanpa ulasan", () => {
    const result = dashboardReviewsDataSchema.safeParse({
      artist: null,
      summary: {
        total: 0,
        averageRating: null,
        withComment: 0,
        distribution: {
          five: 0,
          four: 0,
          three: 0,
          two: 0,
          one: 0,
        },
      },
      reviews: [],
    });

    expect(result.success).toBe(true);
  });
});
