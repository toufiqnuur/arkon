import { and, eq } from "drizzle-orm";

import { getSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { artistPages, services } from "@/lib/db/schema";
import {
  canStoreAdditionalBytes,
  createArtistMediaStorageKey,
  createAvatarStorageKey,
  createPresignedUpload,
  createServiceImageStorageKey,
  getStorageUsage,
} from "@/lib/storage/r2-server";
import {
  storageErrorResponseSchema,
  uploadPresignRequestSchema,
  uploadPresignResponseSchema,
} from "@/lib/storage/schema";

function errorResponse(status: number, code: string, message: string) {
  return Response.json(
    storageErrorResponseSchema.parse({
      ok: false,
      error: {
        code,
        message,
      },
    }),
    { status },
  );
}

export async function POST(request: Request) {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk mengunggah media.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Upload media hanya tersedia untuk seniman.");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "VALIDATION_ERROR", "Request upload tidak valid.");
  }

  const parsed = uploadPresignRequestSchema.safeParse(body);

  if (!parsed.success) {
    return errorResponse(
      400,
      "VALIDATION_ERROR",
      "Gunakan gambar JPEG, PNG, atau WebP dengan ukuran maksimal 2 MB.",
    );
  }

  try {
    const currentUsage = await getStorageUsage();

    if (!canStoreAdditionalBytes(currentUsage, parsed.data.contentLength)) {
      return errorResponse(
        400,
        "STORAGE_LIMIT",
        "Kuota bucket 2 GB sudah tercapai. Hapus media lama sebelum mengunggah media baru.",
      );
    }

    let key: string;

    if (parsed.data.purpose === "avatar") {
      key = createAvatarStorageKey(session.user.id, parsed.data.contentType);
    } else if (parsed.data.purpose === "service-image") {
      const [service] = await db
        .select({ id: services.id })
        .from(services)
        .innerJoin(artistPages, eq(artistPages.id, services.artistPageId))
        .where(and(eq(services.id, parsed.data.serviceId), eq(artistPages.userId, session.user.id)))
        .limit(1);

      if (!service) {
        return errorResponse(404, "NOT_FOUND", "Layanan tidak ditemukan.");
      }

      key = createServiceImageStorageKey(service.id, parsed.data.contentType);
    } else {
      const [artistPage] = await db
        .select({ id: artistPages.id })
        .from(artistPages)
        .where(eq(artistPages.userId, session.user.id))
        .limit(1);

      if (!artistPage) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          "Buat halaman artist sebelum mengunggah logo atau banner.",
        );
      }

      key = createArtistMediaStorageKey(
        artistPage.id,
        parsed.data.purpose,
        parsed.data.contentType,
      );
    }

    const upload = await createPresignedUpload({
      key,
      contentType: parsed.data.contentType,
      contentLength: parsed.data.contentLength,
    });

    return Response.json(
      uploadPresignResponseSchema.parse({
        ok: true,
        data: upload,
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal menyiapkan upload media.");
  }
}
