import "server-only";

import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";

import type { CreatePublicReviewValues } from "@/features/reviews/schema/schema";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db/client";
import { getPostgresErrorCode } from "@/lib/db/postgres-error";
import { artistPages, reviews } from "@/lib/db/schema";

export class PublicReviewNotFoundError extends Error {
  constructor(message = "Halaman seniman tidak ditemukan.") {
    super(message);
    this.name = "PublicReviewNotFoundError";
  }
}

export class PublicReviewConflictError extends Error {
  constructor() {
    super("Anda sudah menulis ulasan untuk seniman ini.");
    this.name = "PublicReviewConflictError";
  }
}

export class ReviewForbiddenError extends Error {
  constructor() {
    super("Hanya pemilik halaman yang dapat membalas ulasan.");
    this.name = "ReviewForbiddenError";
  }
}

export async function createPublicReview(
  userId: string,
  artistPageId: string,
  values: CreatePublicReviewValues,
) {
  const [artistPage] = await db
    .select({ id: artistPages.id })
    .from(artistPages)
    .where(and(eq(artistPages.id, artistPageId), eq(artistPages.isPublished, true)))
    .limit(1);

  if (!artistPage) {
    throw new PublicReviewNotFoundError();
  }

  try {
    const [created] = await db
      .insert(reviews)
      .values({
        artistPageId,
        userId,
        rating: values.rating,
        comment: values.comment,
      })
      .returning({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
      });

    if (!created) {
      throw new Error("Ulasan gagal dibuat.");
    }

    revalidateTag(CACHE_TAGS.reviews, "max");
    revalidateTag(CACHE_TAGS.artists, "max");

    return {
      id: created.id,
      rating: created.rating,
      comment: created.comment,
      createdAt: created.createdAt.toISOString(),
    };
  } catch (error) {
    if (getPostgresErrorCode(error) === "23505") {
      throw new PublicReviewConflictError();
    }

    throw error;
  }
}

export async function replyToReview(userId: string, reviewId: string, reply: string | null) {
  const [review] = await db
    .select({
      id: reviews.id,
      ownerUserId: artistPages.userId,
    })
    .from(reviews)
    .innerJoin(artistPages, eq(artistPages.id, reviews.artistPageId))
    .where(eq(reviews.id, reviewId))
    .limit(1);

  if (!review) {
    throw new PublicReviewNotFoundError("Ulasan tidak ditemukan.");
  }

  if (review.ownerUserId !== userId) {
    throw new ReviewForbiddenError();
  }

  const repliedAt = reply ? new Date() : null;

  await db
    .update(reviews)
    .set({
      reply,
      repliedAt,
      updatedAt: new Date(),
    })
    .where(eq(reviews.id, reviewId));

  revalidateTag(CACHE_TAGS.reviews, "max");

  return {
    id: reviewId,
    reply,
    repliedAt: repliedAt?.toISOString() ?? null,
  };
}
