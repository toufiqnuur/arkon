import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

import { reviewResponseSchema } from "@/features/reviews/schema/schema";
import { serviceResponseSchema } from "@/features/services/schema/schema";

import { artistGallery, artistLinks, artistPages } from "@/lib/db/schema/artists";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(128)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug harus berformat URL aman");

const urlSchema = z.url("URL tidak valid");

export const artistPageInsertSchema = createInsertSchema(artistPages).extend({
  slug: slugSchema,
});

export const artistPageResponseSchema = createSelectSchema(artistPages).extend({
  slug: slugSchema,
});

export const artistGalleryInsertSchema = createInsertSchema(artistGallery).omit({
  id: true,
  createdAt: true,
});

export const artistGalleryResponseSchema = createSelectSchema(artistGallery);

export const artistLinkInsertSchema = createInsertSchema(artistLinks).omit({
  id: true,
});

export const artistLinkResponseSchema = createSelectSchema(artistLinks).extend({
  url: urlSchema,
});

export const artistCategorySummarySchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  artistCount: z.number().int().nonnegative(),
});

export const artistCategoryOptionSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
});

export const artistDirectoryItemSchema = z.object({
  id: z.uuid(),
  slug: slugSchema,
  displayName: z.string().min(1),
  tagline: z.string().nullable(),
  city: z.string().nullable(),
  region: z.string().nullable(),
  category: z
    .object({
      id: z.uuid(),
      slug: z.string(),
      name: z.string(),
    })
    .nullable(),
  serviceCount: z.number().int().nonnegative(),
  reviewCount: z.number().int().nonnegative(),
  averageRating: z.number().min(1).max(5).nullable(),
});

export const artistDirectoryDataSchema = z.object({
  categories: z.array(artistCategorySummarySchema),
  artists: z.array(artistDirectoryItemSchema),
  provinces: z.array(z.string()),
});

export const artistExploreFiltersSchema = z.object({
  query: z.string().trim().max(120, "Kata kunci terlalu panjang."),
  province: z.string().trim().max(120, "Nama provinsi terlalu panjang."),
  category: z.string().trim().max(64, "Kategori terlalu panjang."),
  page: z.number().int().min(1, "Nomor halaman tidak valid."),
});

export const ARTIST_EXPLORE_PAGE_SIZE = 12;

export function parseArtistExploreFilters(
  params: Record<string, string | string[] | undefined>,
): ArtistExploreFilters {
  const shape = artistExploreFiltersSchema.shape;
  const rawQuery = typeof params.q === "string" ? params.q : "";
  const rawProvince = typeof params.provinsi === "string" ? params.provinsi : "";
  const rawCategory = typeof params.kategori === "string" ? params.kategori : "";
  const rawPage = typeof params.page === "string" ? params.page : "";

  const query = shape.query.safeParse(rawQuery);
  const province = shape.province.safeParse(rawProvince);
  const category = shape.category.safeParse(rawCategory);
  const page = shape.page.safeParse(z.coerce.number().int().min(1).catch(1).parse(rawPage));

  return {
    query: query.success ? query.data : "",
    province: province.success ? province.data : "",
    category: category.success ? category.data : "",
    page: page.success ? page.data : 1,
  };
}

export const artistProfileReviewSchema = reviewResponseSchema
  .omit({
    artistPageId: true,
    userId: true,
  })
  .extend({
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    repliedAt: z.iso.datetime().nullable(),
    reviewerName: z.string().min(1),
    reviewerRole: z.enum(["user", "artist"]),
    reviewerIsOwner: z.boolean(),
  });

export const artistProfileViewerSchema = z.object({
  id: z.uuid(),
  isOwner: z.boolean(),
  hasReviewed: z.boolean(),
});

export const artistProfileServiceImageSchema = z.object({
  id: z.uuid(),
  imageKey: z.string(),
  imageUrl: z.url(),
  sortOrder: z.number().int(),
});

export const artistProfileServiceSchema = serviceResponseSchema
  .extend({
    images: z.array(artistProfileServiceImageSchema),
  })
  .transform((service) => ({
    ...service,
    createdAt: service.createdAt.toISOString(),
    updatedAt: service.updatedAt.toISOString(),
  }));

export const artistProfileSchema = z.object({
  id: z.uuid(),
  slug: slugSchema,
  displayName: z.string().min(1),
  tagline: z.string().nullable(),
  about: z.string().nullable(),
  logoUrl: z.url().nullable(),
  bannerUrl: z.url().nullable(),
  city: z.string().nullable(),
  region: z.string().nullable(),
  category: z
    .object({
      id: z.uuid(),
      slug: z.string(),
      name: z.string(),
    })
    .nullable(),
  services: z.array(artistProfileServiceSchema),
  reviews: z.array(artistProfileReviewSchema),
  links: z.array(artistLinkResponseSchema),
  averageRating: z.number().min(1).max(5).nullable(),
  viewer: artistProfileViewerSchema.nullable(),
});

export type ArtistPageInsert = z.output<typeof artistPageInsertSchema>;
export type ArtistPageResponse = z.output<typeof artistPageResponseSchema>;
export type ArtistCategorySummary = z.output<typeof artistCategorySummarySchema>;
export type ArtistCategoryOption = z.output<typeof artistCategoryOptionSchema>;
export const artistExploreResultSchema = z.object({
  artists: z.array(artistDirectoryItemSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});

export type ArtistDirectoryItem = z.output<typeof artistDirectoryItemSchema>;
export type ArtistDirectoryData = z.output<typeof artistDirectoryDataSchema>;
export type ArtistExploreFilters = z.output<typeof artistExploreFiltersSchema>;
export type ArtistExploreResult = z.output<typeof artistExploreResultSchema>;
export type ArtistProfile = z.output<typeof artistProfileSchema>;
