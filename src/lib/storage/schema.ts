import { z } from "zod";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_BUCKET_BYTES = 2 * 1024 * 1024 * 1024;

export const allowedImageContentTypes = ["image/jpeg", "image/png", "image/webp"] as const;

export const uploadPurposeSchema = z.enum([
  "avatar",
  "artist-logo",
  "artist-banner",
  "service-image",
]);

const uploadFileFields = {
  contentType: z.enum(allowedImageContentTypes),
  contentLength: z.number().int().positive().max(MAX_UPLOAD_BYTES, "Ukuran file maksimal 2 MB."),
};

export const uploadPresignRequestSchema = z.discriminatedUnion("purpose", [
  z.object({ purpose: z.literal("avatar"), ...uploadFileFields }).strict(),
  z.object({ purpose: z.literal("artist-logo"), ...uploadFileFields }).strict(),
  z.object({ purpose: z.literal("artist-banner"), ...uploadFileFields }).strict(),
  z
    .object({
      purpose: z.literal("service-image"),
      serviceId: z.uuid("ID layanan tidak valid."),
      ...uploadFileFields,
    })
    .strict(),
]);

export const uploadPresignResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      uploadUrl: z.url(),
      key: z.string().min(1),
      publicUrl: z.url(),
      expiresIn: z.number().int().positive(),
    }),
  })
  .meta({ id: "UploadPresignResponse" });

export const storageErrorResponseSchema = z
  .object({
    ok: z.literal(false),
    error: z.object({
      code: z.string(),
      message: z.string(),
    }),
  })
  .meta({ id: "StorageErrorResponse" });

export type UploadPresignRequest = z.output<typeof uploadPresignRequestSchema>;
export type UploadPurpose = z.output<typeof uploadPurposeSchema>;
