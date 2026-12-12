import { z } from "zod";

import { serviceStatusSchema } from "@/features/services/service-status";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(128)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug harus berformat URL aman");

const optionalTextSchema = (maxLength: number, message: string) =>
  z
    .string()
    .trim()
    .max(maxLength, message)
    .transform((value) => (value.length > 0 ? value : null));

const optionalUuidSchema = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null))
  .pipe(z.uuid("Kategori tidak valid").nullable());

const artistLogoKeySchema = z
  .string()
  .regex(
    /^artist-pages\/[0-9a-f-]{36}\/logo\/[0-9a-f-]{36}\.(jpg|png|webp)$/,
    "Key logo tidak valid.",
  );

const artistBannerKeySchema = z
  .string()
  .regex(
    /^artist-pages\/[0-9a-f-]{36}\/banner\/[0-9a-f-]{36}\.(jpg|png|webp)$/,
    "Key banner tidak valid.",
  );

export const artistMediaUploadKeySchema = z
  .string()
  .regex(
    /^artist-pages\/[0-9a-f-]{36}\/(logo|banner)\/[0-9a-f-]{36}\.(jpg|png|webp)$/,
    "Key media halaman tidak valid.",
  );

export const artistMediaDeleteRequestSchema = z
  .object({
    key: artistMediaUploadKeySchema,
  })
  .strict()
  .meta({ id: "ArtistMediaDeleteRequest" });

export const artistMediaDeleteResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      key: z.string(),
      deleted: z.literal(true),
    }),
  })
  .meta({ id: "ArtistMediaDeleteResponse" });

export const artistPageCategorySchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
});

export const dashboardArtistPageSchema = z
  .object({
    id: z.uuid(),
    slug: slugSchema,
    displayName: z.string().min(1),
    tagline: z.string().nullable(),
    about: z.string().nullable(),
    logoKey: z.string().nullable(),
    bannerKey: z.string().nullable(),
    logoUrl: z.url().nullable(),
    bannerUrl: z.url().nullable(),
    categoryId: z.uuid().nullable(),
    category: artistPageCategorySchema.nullable(),
    city: z.string().nullable(),
    region: z.string().nullable(),
    isPublished: z.boolean(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "DashboardArtistPage" });

export const dashboardArtistPageDataSchema = z
  .object({
    page: dashboardArtistPageSchema.nullable(),
    categories: z.array(artistPageCategorySchema),
  })
  .meta({ id: "DashboardArtistPageData" });

export const dashboardArtistPageResponseSchema = z
  .object({
    ok: z.literal(true),
    data: dashboardArtistPageDataSchema,
  })
  .meta({ id: "DashboardArtistPageResponse" });

export const updateArtistPageSchema = z
  .object({
    slug: slugSchema,
    displayName: z.string().trim().min(1, "Nama seniman wajib diisi").max(128),
    tagline: optionalTextSchema(200, "Tagline maksimal 200 karakter"),
    about: optionalTextSchema(5000, "Tentang seniman maksimal 5000 karakter"),
    logoKey: artistLogoKeySchema.nullable(),
    bannerKey: artistBannerKeySchema.nullable(),
    categoryId: optionalUuidSchema,
    city: optionalTextSchema(128, "Kota maksimal 128 karakter"),
    region: optionalTextSchema(128, "Region maksimal 128 karakter"),
    isPublished: z.boolean(),
  })
  .strict()
  .meta({ id: "UpdateArtistPage" });

export type ArtistPageCategory = z.output<typeof artistPageCategorySchema>;
export type DashboardArtistPage = z.output<typeof dashboardArtistPageSchema>;
export type DashboardArtistPageData = z.output<typeof dashboardArtistPageDataSchema>;
export type UpdateArtistPageInput = z.input<typeof updateArtistPageSchema>;
export type UpdateArtistPageValues = z.output<typeof updateArtistPageSchema>;

export const dashboardLatestServiceSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  status: serviceStatusSchema,
  priceMin: z.number().int().nonnegative().nullable(),
  priceMax: z.number().int().nonnegative().nullable(),
  priceNote: z.string().nullable(),
  updatedAt: z.iso.datetime(),
});

export const dashboardOverviewSchema = z
  .object({
    artist: z
      .object({
        id: z.uuid(),
        slug: slugSchema,
        displayName: z.string().min(1),
      })
      .nullable(),
    totals: z.object({
      activeServices: z.number().int().nonnegative(),
      reviews: z.number().int().nonnegative(),
    }),
    latestServices: z.array(dashboardLatestServiceSchema),
  })
  .meta({ id: "DashboardOverview" });

export const dashboardOverviewResponseSchema = z
  .object({
    ok: z.literal(true),
    data: dashboardOverviewSchema,
  })
  .meta({ id: "DashboardOverviewResponse" });

export const dashboardErrorResponseSchema = z
  .object({
    ok: z.literal(false),
    error: z.object({
      code: z.string(),
      message: z.string(),
      fields: z.record(z.string(), z.string()).optional(),
    }),
  })
  .meta({ id: "DashboardErrorResponse" });

export type DashboardLatestService = z.output<typeof dashboardLatestServiceSchema>;
export type DashboardOverview = z.output<typeof dashboardOverviewSchema>;
export type DashboardOverviewResponse = z.output<typeof dashboardOverviewResponseSchema>;
export type DashboardErrorResponse = z.output<typeof dashboardErrorResponseSchema>;
