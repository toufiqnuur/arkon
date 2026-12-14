import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ArtistPageConflictError,
  ArtistPageValidationError,
  updateDashboardArtistPage,
} from "@/features/artists/lib/artist-page-service";
import { getDashboardArtistPage } from "@/features/artists/queries/queries";
import {
  dashboardArtistPageResponseSchema,
  dashboardErrorResponseSchema,
  updateArtistPageSchema,
} from "@/features/artists/schema/dashboard-schema";
import { getSession } from "@/lib/auth/guards";

function errorResponse(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  return Response.json(
    dashboardErrorResponseSchema.parse({
      ok: false,
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
      },
    }),
    { status },
  );
}

export async function GET() {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka dashboard.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Dashboard ini hanya tersedia untuk seniman.");
  }

  const data = await getDashboardArtistPage(session.user.id);

  return Response.json(
    dashboardArtistPageResponseSchema.parse({
      ok: true,
      data,
    }),
  );
}

export async function PATCH(request: Request) {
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

  const parsed = updateArtistPageSchema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    const fields = Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        messages?.[0] ?? "Data tidak valid.",
      ]),
    );

    return errorResponse(400, "VALIDATION_ERROR", "Periksa kembali data halaman artist.", fields);
  }

  const input = parsed.data;

  try {
    const data = await updateDashboardArtistPage(session.user.id, input);

    revalidatePath("/");
    revalidatePath("/seniman/[slug]", "page");
    revalidatePath("/dashboard/panggung");

    return Response.json(
      dashboardArtistPageResponseSchema.parse({
        ok: true,
        data,
      }),
    );
  } catch (error) {
    if (error instanceof ArtistPageConflictError) {
      return errorResponse(409, "CONFLICT", error.message, {
        [error.field]: "Slug harus unik.",
      });
    }

    if (error instanceof ArtistPageValidationError) {
      return errorResponse(400, "VALIDATION_ERROR", error.message, {
        [error.field]: error.message,
      });
    }

    console.error("Gagal menyimpan halaman artist", error);
    return errorResponse(500, "INTERNAL", "Gagal menyimpan halaman artist.");
  }
}
