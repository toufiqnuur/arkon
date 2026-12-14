import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

import { reviews } from "@/lib/db/schema/reviews";

const ratingSchema = z.number().int().min(1).max(5);

export const reviewInsertSchema = createInsertSchema(reviews)
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
  })
  .extend({
    rating: ratingSchema,
  });

export const reviewResponseSchema = createSelectSchema(reviews).extend({
  rating: ratingSchema,
});

export const createPublicReviewSchema = z
  .object({
    rating: z.number().int().min(1, "Rating harus antara 1 dan 5.").max(5),
    comment: z
      .string()
      .trim()
      .max(1000, "Ulasan maksimal 1000 karakter.")
      .nullable()
      .transform((value) => (value && value.length > 0 ? value : null)),
  })
  .strict()
  .meta({ id: "CreatePublicReview" });

export const replyReviewSchema = z
  .object({
    reply: z
      .string()
      .trim()
      .max(1000, "Balasan maksimal 1000 karakter.")
      .transform((value) => (value.length > 0 ? value : null)),
  })
  .strict()
  .meta({ id: "ReplyReview" });

export const publicReviewResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      rating: z.number().int().min(1).max(5),
      comment: z.string().nullable(),
      createdAt: z.iso.datetime(),
    }),
  })
  .meta({ id: "PublicReviewResponse" });

export const reviewReplyResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      reply: z.string().nullable(),
      repliedAt: z.iso.datetime().nullable(),
    }),
  })
  .meta({ id: "ReviewReplyResponse" });

export type ReviewInsert = z.output<typeof reviewInsertSchema>;
export type ReviewResponse = z.output<typeof reviewResponseSchema>;
export type CreatePublicReviewInput = z.input<typeof createPublicReviewSchema>;
export type CreatePublicReviewValues = z.output<typeof createPublicReviewSchema>;
