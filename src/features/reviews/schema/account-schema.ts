import { z } from "zod";

export const accountReviewSchema = z
  .object({
    id: z.uuid(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().nullable(),
    reply: z.string().nullable(),
    repliedAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime(),
    artist: z.object({
      id: z.uuid(),
      slug: z.string(),
      displayName: z.string().min(1),
    }),
  })
  .meta({ id: "AccountReview" });

export const accountReviewsDataSchema = z
  .object({
    reviews: z.array(accountReviewSchema),
  })
  .meta({ id: "AccountReviewsData" });

export const accountReviewsResponseSchema = z
  .object({
    ok: z.literal(true),
    data: accountReviewsDataSchema,
  })
  .meta({ id: "AccountReviewsResponse" });

export type AccountReview = z.output<typeof accountReviewSchema>;
export type AccountReviewsData = z.output<typeof accountReviewsDataSchema>;
export type AccountReviewsResponse = z.output<typeof accountReviewsResponseSchema>;
