import { z } from "zod";

import { serviceStatusSchema } from "@/features/services/service-status";

export const dashboardServiceFilterSchema = z
  .enum(["all", "active", "draft", "archived"])
  .meta({ id: "DashboardServiceFilter" });

export const MAX_SERVICE_IMAGES = 6;

export const serviceImageKeySchema = z
  .string()
  .regex(
    /^services\/[0-9a-f-]{36}\/images\/[0-9a-f-]{36}\.(jpg|png|webp)$/,
    "Key gambar layanan tidak valid.",
  )
  .meta({ id: "ServiceImageKey" });

const optionalTextSchema = (maxLength: number, message: string) =>
  z
    .union([z.string().trim().max(maxLength, message), z.null()])
    .transform((value) => (typeof value === "string" && value.length > 0 ? value : null));

const optionalPriceSchema = z
  .number({ message: "Harga harus berupa angka." })
  .int("Harga harus berupa bilangan bulat.")
  .nonnegative("Harga tidak boleh negatif.")
  .nullable();

const serviceFormBaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Nama layanan minimal 3 karakter.")
    .max(128, "Nama layanan maksimal 128 karakter."),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(2000, "Deskripsi maksimal 2000 karakter."),
  priceMin: optionalPriceSchema,
  priceMax: optionalPriceSchema,
  priceNote: optionalTextSchema(200, "Catatan harga maksimal 200 karakter"),
  durationNote: optionalTextSchema(128, "Estimasi durasi maksimal 128 karakter"),
  status: serviceStatusSchema,
  sortOrder: z
    .number({ message: "Urutan harus berupa angka." })
    .int("Urutan harus berupa bilangan bulat.")
    .nonnegative("Urutan tidak boleh negatif."),
});

export const serviceFormSchema = serviceFormBaseSchema.superRefine((service, context) => {
  if (
    service.priceMin !== null &&
    service.priceMax !== null &&
    service.priceMin > service.priceMax
  ) {
    context.addIssue({
      code: "custom",
      message: "Harga minimum tidak boleh lebih besar dari harga maksimum.",
      path: ["priceMax"],
    });
  }
});

export const createServiceSchema = serviceFormSchema.strict().meta({ id: "CreateService" });

export const updateServiceSchema = serviceFormSchema.strict().meta({ id: "UpdateService" });

export const updateServiceImagesSchema = z
  .object({
    imageKeys: z
      .array(serviceImageKeySchema)
      .max(MAX_SERVICE_IMAGES, `Maksimal ${MAX_SERVICE_IMAGES} gambar per layanan.`),
  })
  .strict()
  .meta({ id: "UpdateServiceImages" });

export const dashboardServiceFilterQuerySchema = z.object({
  filter: dashboardServiceFilterSchema.optional(),
});

export const dashboardServiceIdParamSchema = z.object({
  id: z.uuid(),
});

export const dashboardServiceImageSchema = z
  .object({
    id: z.uuid(),
    imageKey: z.string(),
    imageUrl: z.url(),
    sortOrder: z.number().int(),
  })
  .meta({ id: "DashboardServiceImage" });

export const dashboardServiceSchema = z
  .object({
    id: z.uuid(),
    title: z.string().min(1),
    description: z.string(),
    priceMin: z.number().int().nonnegative().nullable(),
    priceMax: z.number().int().nonnegative().nullable(),
    priceNote: z.string().nullable(),
    durationNote: z.string().nullable(),
    status: serviceStatusSchema,
    archivedAt: z.iso.datetime().nullable(),
    sortOrder: z.number().int(),
    imageCount: z.number().int().nonnegative(),
    images: z.array(dashboardServiceImageSchema),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .meta({ id: "DashboardService" });

export const dashboardServicesDataSchema = z
  .object({
    artist: z
      .object({
        id: z.uuid(),
        displayName: z.string().min(1),
      })
      .nullable(),
    totals: z.object({
      all: z.number().int().nonnegative(),
      active: z.number().int().nonnegative(),
      draft: z.number().int().nonnegative(),
      archived: z.number().int().nonnegative(),
    }),
    services: z.array(dashboardServiceSchema),
  })
  .meta({ id: "DashboardServicesData" });

export const dashboardServicesResponseSchema = z
  .object({
    ok: z.literal(true),
    data: dashboardServicesDataSchema,
  })
  .meta({ id: "DashboardServicesResponse" });

export const updateServiceArchiveSchema = z
  .object({
    action: z.enum(["archive", "restore"]),
  })
  .strict()
  .meta({ id: "UpdateServiceArchive" });

export const dashboardServiceArchiveResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      archivedAt: z.iso.datetime().nullable(),
    }),
  })
  .meta({ id: "DashboardServiceArchiveResponse" });

export const dashboardServiceDeleteResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      deleted: z.literal(true),
    }),
  })
  .meta({ id: "DashboardServiceDeleteResponse" });

export const dashboardServiceCreateResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
    }),
  })
  .meta({ id: "DashboardServiceCreateResponse" });

export const dashboardServiceUpdateResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      updatedAt: z.iso.datetime(),
    }),
  })
  .meta({ id: "DashboardServiceUpdateResponse" });

export const dashboardServiceImagesResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      images: z.array(dashboardServiceImageSchema),
    }),
  })
  .meta({ id: "DashboardServiceImagesResponse" });

export const dashboardServiceImagesCleanupResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      id: z.uuid(),
      deletedKeys: z.array(z.string()),
    }),
  })
  .meta({ id: "DashboardServiceImagesCleanupResponse" });

export type DashboardServiceFilter = z.output<typeof dashboardServiceFilterSchema>;
export type DashboardService = z.output<typeof dashboardServiceSchema>;
export type DashboardServiceImage = z.output<typeof dashboardServiceImageSchema>;
export type DashboardServicesData = z.output<typeof dashboardServicesDataSchema>;
export type ServiceFormValues = z.output<typeof serviceFormSchema>;
export type ServiceFormInput = z.input<typeof serviceFormSchema>;
