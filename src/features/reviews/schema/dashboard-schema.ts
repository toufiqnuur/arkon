import { z } from "zod";

const dashboardReviewRatingSchema = z.number().int().min(1).max(5);

export const dashboardRatingDistributionSchema = z
  .object({
    five: z.number().int().nonnegative(),
    four: z.number().int().nonnegative(),
    three: z.number().int().nonnegative(),
    two: z.number().int().nonnegative(),
    one: z.number().int().nonnegative(),
  })
  .meta({ id: "DashboardRatingDistribution" });

export const dashboardReviewSchema = z
  .object({
    id: z.uuid(),
    rating: dashboardReviewRatingSchema,
    comment: z.string().nullable(),
    reviewerName: z.string().min(1),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "DashboardReview" });

export const dashboardReviewsDataSchema = z
  .object({
    artist: z
      .object({
        id: z.uuid(),
        slug: z.string(),
        displayName: z.string().min(1),
      })
      .nullable(),
    summary: z.object({
      total: z.number().int().nonnegative(),
      averageRating: z.number().min(1).max(5).nullable(),
      withComment: z.number().int().nonnegative(),
      distribution: dashboardRatingDistributionSchema,
    }),
    reviews: z.array(dashboardReviewSchema),
  })
  .meta({ id: "DashboardReviewsData" });

export const dashboardReviewsResponseSchema = z
  .object({
    ok: z.literal(true),
    data: dashboardReviewsDataSchema,
  })
  .meta({ id: "DashboardReviewsResponse" });

export type DashboardReview = z.output<typeof dashboardReviewSchema>;
export type DashboardReviewsData = z.output<typeof dashboardReviewsDataSchema>;
export type DashboardReviewsResponse = z.output<typeof dashboardReviewsResponseSchema>;
