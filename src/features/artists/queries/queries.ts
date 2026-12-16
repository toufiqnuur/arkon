import "server-only";

import { and, asc, count, desc, eq, ilike, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { z } from "zod";
import type {
  DashboardArtistPageData,
  DashboardOverview,
} from "@/features/artists/schema/dashboard-schema";
import {
  dashboardArtistPageDataSchema,
  dashboardOverviewSchema,
} from "@/features/artists/schema/dashboard-schema";
import type {
  ArtistCategoryOption,
  ArtistDirectoryData,
  ArtistExploreResult,
  ArtistProfile,
} from "@/features/artists/schema/schema";
import {
  ARTIST_EXPLORE_PAGE_SIZE,
  artistCategoryOptionSchema,
  artistDirectoryDataSchema,
  artistExploreResultSchema,
  artistProfileSchema,
} from "@/features/artists/schema/schema";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db/client";
import {
  artistLinks,
  artistPages,
  categories,
  reviews,
  serviceImages,
  services,
  user,
} from "@/lib/db/schema";
import { buildStoragePublicUrl } from "@/lib/storage/r2-server";

export const ARTIST_DIRECTORY_FEATURED_LIMIT = 6;

export async function getArtistDirectory(): Promise<ArtistDirectoryData> {
  "use cache";
  cacheLife("catalog");
  cacheTag(CACHE_TAGS.artists, CACHE_TAGS.categories);

  const serviceStats = db
    .select({
      artistPageId: services.artistPageId,
      serviceCount: sql<number>`count(*)::int`.as("service_count"),
    })
    .from(services)
    .where(and(eq(services.status, "active"), isNull(services.archivedAt)))
    .groupBy(services.artistPageId)
    .as("service_stats");

  const reviewStats = db
    .select({
      artistPageId: reviews.artistPageId,
      reviewCount: sql<number>`count(*)::int`.as("review_count"),
      averageRating: sql<string>`round(avg(${reviews.rating})::numeric, 1)::text`.as(
        "average_rating",
      ),
      rawAvg: sql<number>`avg(${reviews.rating})`.as("raw_avg"),
    })
    .from(reviews)
    .groupBy(reviews.artistPageId)
    .as("review_stats");

  const [artistRows, categoryRows, provinceRows] = await Promise.all([
    db
      .select({
        id: artistPages.id,
        slug: artistPages.slug,
        displayName: artistPages.displayName,
        tagline: artistPages.tagline,
        city: artistPages.city,
        region: artistPages.region,
        categoryId: categories.id,
        categoryName: categories.name,
        categorySlug: categories.slug,
        serviceCount: sql<number>`coalesce(${serviceStats.serviceCount}, 0)`,
        reviewCount: sql<number>`coalesce(${reviewStats.reviewCount}, 0)`,
        averageRating: reviewStats.averageRating,
      })
      .from(artistPages)
      .leftJoin(categories, eq(categories.id, artistPages.categoryId))
      .leftJoin(serviceStats, eq(serviceStats.artistPageId, artistPages.id))
      .leftJoin(reviewStats, eq(reviewStats.artistPageId, artistPages.id))
      .where(eq(artistPages.isPublished, true))
      .orderBy(
        sql`${reviewStats.rawAvg} DESC NULLS LAST`,
        desc(sql`coalesce(${reviewStats.reviewCount}, 0)`),
        asc(artistPages.displayName),
      )
      .limit(ARTIST_DIRECTORY_FEATURED_LIMIT),
    db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        artistCount: sql<number>`count(${artistPages.id})::int`,
      })
      .from(categories)
      .leftJoin(
        artistPages,
        and(eq(artistPages.categoryId, categories.id), eq(artistPages.isPublished, true)),
      )
      .groupBy(categories.id)
      .orderBy(asc(categories.sortOrder)),
    db
      .selectDistinct({ region: artistPages.region })
      .from(artistPages)
      .where(and(eq(artistPages.isPublished, true), isNotNull(artistPages.region)))
      .orderBy(asc(artistPages.region)),
  ]);

  return artistDirectoryDataSchema.parse({
    categories: categoryRows.map((category) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      artistCount: category.artistCount,
    })),
    artists: artistRows.map((artist) => ({
      id: artist.id,
      slug: artist.slug,
      displayName: artist.displayName,
      tagline: artist.tagline,
      city: artist.city,
      region: artist.region,
      category:
        artist.categoryId && artist.categoryName && artist.categorySlug
          ? {
              id: artist.categoryId,
              name: artist.categoryName,
              slug: artist.categorySlug,
            }
          : null,
      serviceCount: artist.serviceCount,
      reviewCount: artist.reviewCount,
      averageRating: artist.averageRating ? Number(artist.averageRating) : null,
    })),
    provinces: provinceRows
      .map((province) => province.region)
      .filter((region): region is string => Boolean(region)),
  });
}

function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export const getArtistCategories = cache(async (): Promise<ArtistCategoryOption[]> => {
  const rows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
    })
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return z.array(artistCategoryOptionSchema).parse(rows);
});

export const getExploreArtists = cache(
  async (
    query: string,
    province: string,
    category: string,
    page: number,
  ): Promise<ArtistExploreResult> => {
    const keyword = query.trim();
    const selectedProvince = province.trim();
    const selectedCategory = category.trim();
    const pattern = `%${escapeLikePattern(keyword)}%`;

    const keywordFilter = keyword
      ? or(
          ilike(artistPages.displayName, pattern),
          ilike(artistPages.tagline, pattern),
          ilike(artistPages.city, pattern),
          ilike(artistPages.region, pattern),
          ilike(categories.name, pattern),
        )
      : undefined;
    const provinceFilter = selectedProvince ? eq(artistPages.region, selectedProvince) : undefined;
    const categoryFilter = selectedCategory ? eq(categories.slug, selectedCategory) : undefined;
    const where = and(
      eq(artistPages.isPublished, true),
      keywordFilter,
      provinceFilter,
      categoryFilter,
    );

    async function fetchPage(targetPage: number) {
      return db
        .select({
          id: artistPages.id,
          slug: artistPages.slug,
          displayName: artistPages.displayName,
          tagline: artistPages.tagline,
          city: artistPages.city,
          region: artistPages.region,
          categoryId: categories.id,
          categoryName: categories.name,
          categorySlug: categories.slug,
          serviceCount: sql<number>`count(distinct ${services.id}) filter (where ${services.status} = 'active' and ${services.archivedAt} is null)::int`,
          reviewCount: sql<number>`count(distinct ${reviews.id})::int`,
          averageRating: sql<string | null>`round(avg(${reviews.rating})::numeric, 1)::text`,
        })
        .from(artistPages)
        .leftJoin(categories, eq(categories.id, artistPages.categoryId))
        .leftJoin(
          services,
          and(
            eq(services.artistPageId, artistPages.id),
            eq(services.status, "active"),
            isNull(services.archivedAt),
          ),
        )
        .leftJoin(reviews, eq(reviews.artistPageId, artistPages.id))
        .where(where)
        .groupBy(
          artistPages.id,
          artistPages.slug,
          artistPages.displayName,
          artistPages.tagline,
          artistPages.city,
          artistPages.region,
          categories.id,
          categories.name,
          categories.slug,
        )
        .orderBy(asc(artistPages.displayName))
        .limit(ARTIST_EXPLORE_PAGE_SIZE)
        .offset((targetPage - 1) * ARTIST_EXPLORE_PAGE_SIZE);
    }

    const [countRows, rows] = await Promise.all([
      db
        .select({ value: count() })
        .from(artistPages)
        .leftJoin(categories, eq(categories.id, artistPages.categoryId))
        .where(where),
      fetchPage(page),
    ]);

    const total = countRows[0]?.value ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / ARTIST_EXPLORE_PAGE_SIZE));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const finalRows = safePage === page ? rows : await fetchPage(safePage);

    return artistExploreResultSchema.parse({
      artists: finalRows.map((artist) => ({
        id: artist.id,
        slug: artist.slug,
        displayName: artist.displayName,
        tagline: artist.tagline,
        city: artist.city,
        region: artist.region,
        category:
          artist.categoryId && artist.categoryName && artist.categorySlug
            ? {
                id: artist.categoryId,
                name: artist.categoryName,
                slug: artist.categorySlug,
              }
            : null,
        serviceCount: artist.serviceCount,
        reviewCount: artist.reviewCount,
        averageRating: artist.averageRating ? Number(artist.averageRating) : null,
      })),
      total,
      page: safePage,
      pageSize: ARTIST_EXPLORE_PAGE_SIZE,
      totalPages,
    });
  },
);

async function getArtistCatalog(slug: string) {
  "use cache";
  cacheLife("catalog");
  cacheTag(CACHE_TAGS.artists, CACHE_TAGS.services, CACHE_TAGS.reviews);

  const [artistRow] = await db
    .select({
      id: artistPages.id,
      slug: artistPages.slug,
      displayName: artistPages.displayName,
      tagline: artistPages.tagline,
      about: artistPages.about,
      logoKey: artistPages.logoKey,
      bannerKey: artistPages.bannerKey,
      city: artistPages.city,
      region: artistPages.region,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
      userId: artistPages.userId,
    })
    .from(artistPages)
    .leftJoin(categories, eq(categories.id, artistPages.categoryId))
    .where(and(eq(artistPages.slug, slug), eq(artistPages.isPublished, true)))
    .limit(1);

  if (!artistRow) {
    return null;
  }

  const [serviceRows, serviceImageRows, reviewRows, linkRows] = await Promise.all([
    db
      .select()
      .from(services)
      .where(
        and(
          eq(services.artistPageId, artistRow.id),
          eq(services.status, "active"),
          isNull(services.archivedAt),
        ),
      )
      .orderBy(asc(services.sortOrder)),
    db
      .select({
        id: serviceImages.id,
        serviceId: serviceImages.serviceId,
        imageKey: serviceImages.imageKey,
        sortOrder: serviceImages.sortOrder,
      })
      .from(serviceImages)
      .innerJoin(services, eq(services.id, serviceImages.serviceId))
      .where(eq(services.artistPageId, artistRow.id))
      .orderBy(asc(serviceImages.sortOrder)),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        reply: reviews.reply,
        repliedAt: reviews.repliedAt,
        createdAt: reviews.createdAt,
        updatedAt: reviews.updatedAt,
        reviewerId: reviews.userId,
        reviewerName: user.name,
        reviewerRole: user.role,
      })
      .from(reviews)
      .innerJoin(user, eq(user.id, reviews.userId))
      .where(eq(reviews.artistPageId, artistRow.id))
      .orderBy(desc(reviews.createdAt)),
    db
      .select()
      .from(artistLinks)
      .where(eq(artistLinks.artistPageId, artistRow.id))
      .orderBy(asc(artistLinks.sortOrder)),
  ]);

  const ratingTotal = reviewRows.reduce((total, review) => total + review.rating, 0);
  const imagesByService = new Map<
    string,
    Array<{ id: string; imageKey: string; imageUrl: string; sortOrder: number }>
  >();

  for (const image of serviceImageRows) {
    const collection = imagesByService.get(image.serviceId) ?? [];

    collection.push({
      id: image.id,
      imageKey: image.imageKey,
      imageUrl: buildStoragePublicUrl(image.imageKey),
      sortOrder: image.sortOrder,
    });
    imagesByService.set(image.serviceId, collection);
  }

  return {
    ownerId: artistRow.userId,
    reviewerIds: reviewRows.map((review) => review.reviewerId),
    profile: {
      id: artistRow.id,
      slug: artistRow.slug,
      displayName: artistRow.displayName,
      tagline: artistRow.tagline,
      about: artistRow.about,
      logoUrl: artistRow.logoKey ? buildStoragePublicUrl(artistRow.logoKey) : null,
      bannerUrl: artistRow.bannerKey ? buildStoragePublicUrl(artistRow.bannerKey) : null,
      city: artistRow.city,
      region: artistRow.region,
      category:
        artistRow.categoryId && artistRow.categoryName && artistRow.categorySlug
          ? {
              id: artistRow.categoryId,
              name: artistRow.categoryName,
              slug: artistRow.categorySlug,
            }
          : null,
      services: serviceRows.map((service) => ({
        ...service,
        images: imagesByService.get(service.id) ?? [],
      })),
      reviews: reviewRows.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        reply: review.reply,
        repliedAt: review.repliedAt?.toISOString() ?? null,
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString(),
        reviewerName: review.reviewerName,
        reviewerRole: review.reviewerRole,
        reviewerIsOwner: review.reviewerId === artistRow.userId,
      })),
      links: linkRows,
      averageRating: reviewRows.length > 0 ? ratingTotal / reviewRows.length : null,
    },
  };
}

export const getArtistProfile = cache(
  async (slug: string, viewerId: string | null = null): Promise<ArtistProfile | null> => {
    const catalog = await getArtistCatalog(slug);

    if (!catalog) {
      return null;
    }

    return artistProfileSchema.parse({
      ...catalog.profile,
      viewer:
        viewerId === null
          ? null
          : {
              id: viewerId,
              isOwner: viewerId === catalog.ownerId,
              hasReviewed: catalog.reviewerIds.includes(viewerId),
            },
    });
  },
);

export const getDashboardArtistPage = cache(
  async (userId: string): Promise<DashboardArtistPageData> => {
    const [pageRows, categoryRows] = await Promise.all([
      db
        .select({
          id: artistPages.id,
          slug: artistPages.slug,
          displayName: artistPages.displayName,
          tagline: artistPages.tagline,
          about: artistPages.about,
          logoKey: artistPages.logoKey,
          bannerKey: artistPages.bannerKey,
          categoryId: artistPages.categoryId,
          categoryName: categories.name,
          categorySlug: categories.slug,
          city: artistPages.city,
          region: artistPages.region,
          isPublished: artistPages.isPublished,
          updatedAt: artistPages.updatedAt,
        })
        .from(artistPages)
        .leftJoin(categories, eq(categories.id, artistPages.categoryId))
        .where(eq(artistPages.userId, userId))
        .limit(1),
      db
        .select({
          id: categories.id,
          slug: categories.slug,
          name: categories.name,
        })
        .from(categories)
        .orderBy(asc(categories.sortOrder)),
    ]);

    const page = pageRows[0];

    return dashboardArtistPageDataSchema.parse({
      page: page
        ? {
            id: page.id,
            slug: page.slug,
            displayName: page.displayName,
            tagline: page.tagline,
            about: page.about,
            logoKey: page.logoKey,
            bannerKey: page.bannerKey,
            logoUrl: page.logoKey ? buildStoragePublicUrl(page.logoKey) : null,
            bannerUrl: page.bannerKey ? buildStoragePublicUrl(page.bannerKey) : null,
            categoryId: page.categoryId,
            category:
              page.categoryId && page.categoryName && page.categorySlug
                ? {
                    id: page.categoryId,
                    name: page.categoryName,
                    slug: page.categorySlug,
                  }
                : null,
            city: page.city,
            region: page.region,
            isPublished: page.isPublished,
            updatedAt: page.updatedAt.toISOString(),
          }
        : null,
      categories: categoryRows,
    });
  },
);

export const getDashboardOverview = cache(async (userId: string): Promise<DashboardOverview> => {
  const [artistRow] = await db
    .select({
      id: artistPages.id,
      slug: artistPages.slug,
      displayName: artistPages.displayName,
    })
    .from(artistPages)
    .where(eq(artistPages.userId, userId))
    .limit(1);

  if (!artistRow) {
    return dashboardOverviewSchema.parse({
      artist: null,
      totals: {
        activeServices: 0,
        reviews: 0,
      },
      latestServices: [],
    });
  }

  const [activeServiceCount, reviewCount, latestServiceRows] = await Promise.all([
    db
      .select({ value: count() })
      .from(services)
      .where(
        and(
          eq(services.artistPageId, artistRow.id),
          eq(services.status, "active"),
          isNull(services.archivedAt),
        ),
      ),
    db.select({ value: count() }).from(reviews).where(eq(reviews.artistPageId, artistRow.id)),
    db
      .select({
        id: services.id,
        title: services.title,
        status: services.status,
        priceMin: services.priceMin,
        priceMax: services.priceMax,
        priceNote: services.priceNote,
        updatedAt: services.updatedAt,
      })
      .from(services)
      .where(
        and(
          eq(services.artistPageId, artistRow.id),
          inArray(services.status, ["active", "draft"]),
          isNull(services.archivedAt),
        ),
      )
      .orderBy(desc(services.updatedAt))
      .limit(5),
  ]);

  return dashboardOverviewSchema.parse({
    artist: {
      id: artistRow.id,
      slug: artistRow.slug,
      displayName: artistRow.displayName,
    },
    totals: {
      activeServices: activeServiceCount[0]?.value ?? 0,
      reviews: reviewCount[0]?.value ?? 0,
    },
    latestServices: latestServiceRows.map((service) => ({
      id: service.id,
      title: service.title,
      status: service.status,
      priceMin: service.priceMin,
      priceMax: service.priceMax,
      priceNote: service.priceNote,
      updatedAt: service.updatedAt.toISOString(),
    })),
  });
});
