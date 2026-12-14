import { eq } from "drizzle-orm";
import {
  artistMediaDeleteRequestSchema,
  artistMediaDeleteResponseSchema,
  dashboardErrorResponseSchema,
} from "@/features/artists/schema/dashboard-schema";
import { getSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { artistPages } from "@/lib/db/schema";
import { deleteStorageObject, isOwnedArtistMediaKey } from "@/lib/storage/r2-server";

function errorResponse(status: number, code: string, message: string) {
  return Response.json(
    dashboardErrorResponseSchema.parse({
      ok: false,
      error: {
        code,
        message,
      },
    }),
    { status },
  );
}

export async function DELETE(request: Request) {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka dashboard.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Dashboard ini hanya tersedia untuk seniman.");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "VALIDATION_ERROR", "Format data tidak valid.");
  }

  const parsed = artistMediaDeleteRequestSchema.safeParse(body);

  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", "Key media halaman tidak valid.");
  }

  const [artistPage] = await db
    .select({
      id: artistPages.id,
      logoKey: artistPages.logoKey,
      bannerKey: artistPages.bannerKey,
    })
    .from(artistPages)
    .where(eq(artistPages.userId, session.user.id))
    .limit(1);

  if (!artistPage) {
    return errorResponse(404, "NOT_FOUND", "Halaman artist tidak ditemukan.");
  }

  const mediaKey = parsed.data.key;
  const isLogo = mediaKey.includes("/logo/");
  const isOwned = isOwnedArtistMediaKey(
    mediaKey,
    artistPage.id,
    isLogo ? "artist-logo" : "artist-banner",
  );

  if (!isOwned) {
    return errorResponse(403, "FORBIDDEN", "Media halaman tidak valid.");
  }

  if (mediaKey === artistPage.logoKey || mediaKey === artistPage.bannerKey) {
    return errorResponse(
      409,
      "CONFLICT",
      "Media yang sedang digunakan tidak dapat dihapus secara langsung.",
    );
  }

  try {
    await deleteStorageObject(mediaKey);

    return Response.json(
      artistMediaDeleteResponseSchema.parse({
        ok: true,
        data: {
          key: mediaKey,
          deleted: true,
        },
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal membersihkan media halaman.");
  }
}
