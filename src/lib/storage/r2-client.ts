import type { UploadPurpose } from "@/lib/storage/schema";
import {
  storageErrorResponseSchema,
  uploadPresignRequestSchema,
  uploadPresignResponseSchema,
} from "@/lib/storage/schema";

async function uploadStorageBlob(blob: Blob, purpose: UploadPurpose, serviceId?: string) {
  const requestBody =
    purpose === "service-image"
      ? uploadPresignRequestSchema.parse({
          purpose,
          serviceId,
          contentType: blob.type,
          contentLength: blob.size,
        })
      : uploadPresignRequestSchema.parse({
          purpose,
          contentType: blob.type,
          contentLength: blob.size,
        });

  const presignResponse = await fetch("/api/upload/presign", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  const presignPayload: unknown = await presignResponse.json();

  if (!presignResponse.ok) {
    const error = storageErrorResponseSchema.safeParse(presignPayload);

    throw new Error(error.success ? error.data.error.message : "Gagal membuat URL upload media.");
  }

  const { uploadUrl, key, publicUrl } = uploadPresignResponseSchema.parse(presignPayload).data;

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": blob.type,
    },
    body: blob,
  });

  if (!uploadResponse.ok) {
    throw new Error("Gagal mengunggah media. Silakan coba lagi.");
  }

  return { key, publicUrl };
}

export function uploadAvatar(blob: Blob) {
  return uploadStorageBlob(blob, "avatar");
}

export function uploadArtistLogo(blob: Blob) {
  return uploadStorageBlob(blob, "artist-logo");
}

export function uploadArtistBanner(blob: Blob) {
  return uploadStorageBlob(blob, "artist-banner");
}

export function uploadServiceImage(blob: Blob, serviceId: string) {
  return uploadStorageBlob(blob, "service-image", serviceId);
}
