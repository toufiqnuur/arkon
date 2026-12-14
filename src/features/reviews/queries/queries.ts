import "server-only";

import { desc, eq } from "drizzle-orm";
import { cache } from "react";
import type { AccountReviewsData } from "@/features/reviews/schema/account-schema";
import { accountReviewsDataSchema } from "@/features/reviews/schema/account-schema";
import type { DashboardReviewsData } from "@/features/reviews/schema/dashboard-schema";
import { dashboardReviewsDataSchema } from "@/features/reviews/schema/dashboard-schema";
import { db } from "@/lib/db/client";
import { artistPages, reviews, user } from "@/lib/db/schema";

export const getAccountReviews = cache(async (userId: string): Promise<AccountReviewsData> => {
  const reviewRows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      reply: reviews.reply,
      repliedAt: reviews.repliedAt,
      createdAt: reviews.createdAt,
      artistId: artistPages.id,
      artistSlug: artistPages.slug,
      artistDisplayName: artistPages.displayName,
    })
    .from(reviews)
    .innerJoin(artistPages, eq(artistPages.id, reviews.artistPageId))
    .where(eq(reviews.userId, userId))
    .orderBy(desc(reviews.createdAt));

  return accountReviewsDataSchema.parse({
    reviews: reviewRows.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      reply: review.reply,
      repliedAt: review.repliedAt?.toISOString() ?? null,
      createdAt: review.createdAt.toISOString(),
      artist: {
        id: review.artistId,
        slug: review.artistSlug,
        displayName: review.artistDisplayName,
      },
    })),
  });
});

export const getDashboardReviews = cache(async (userId: string): Promise<DashboardReviewsData> => {
  const [artistPage] = await db
    .select({
      id: artistPages.id,
      slug: artistPages.slug,
      displayName: artistPages.displayName,
    })
    .from(artistPages)
    .where(eq(artistPages.userId, userId))
    .limit(1);

  if (!artistPage) {
    return dashboardReviewsDataSchema.parse({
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
  }

  const reviewRows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      reviewerName: user.name,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .innerJoin(user, eq(user.id, reviews.userId))
    .where(eq(reviews.artistPageId, artistPage.id))
    .orderBy(desc(reviews.createdAt));

  const distribution = {
    five: 0,
    four: 0,
    three: 0,
    two: 0,
    one: 0,
  };

  let ratingTotal = 0;
  let withComment = 0;

  for (const review of reviewRows) {
    ratingTotal += review.rating;

    if (review.comment?.trim()) {
      withComment += 1;
    }

    if (review.rating === 5) distribution.five += 1;
    if (review.rating === 4) distribution.four += 1;
    if (review.rating === 3) distribution.three += 1;
    if (review.rating === 2) distribution.two += 1;
    if (review.rating === 1) distribution.one += 1;
  }

  const averageRating =
    reviewRows.length > 0 ? Math.round((ratingTotal / reviewRows.length) * 10) / 10 : null;

  return dashboardReviewsDataSchema.parse({
    artist: {
      id: artistPage.id,
      slug: artistPage.slug,
      displayName: artistPage.displayName,
    },
    summary: {
      total: reviewRows.length,
      averageRating,
      withComment,
      distribution,
    },
    reviews: reviewRows.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      reviewerName: review.reviewerName,
      createdAt: review.createdAt.toISOString(),
    })),
  });
});
