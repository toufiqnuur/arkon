import { revalidatePath } from "next/cache";
import { z } from "zod";

import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import {
  cleanupDashboardServiceImages,
  DashboardServiceNotFoundError,
  DashboardServiceValidationError,
  replaceDashboardServiceImages,
} from "@/features/services/lib/service";
import {
  dashboardServiceImagesCleanupResponseSchema,
  dashboardServiceImagesResponseSchema,
  updateServiceImagesSchema,
} from "@/features/services/schema/dashboard-schema";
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

function isUuid(value: string) {
  return z.uuid().safeParse(value).success;
}

export async function PUT(
  request: Request,
  context: RouteContext<"/api/dashboard/services/[id]/images">,
) {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka dashboard.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Dashboard ini hanya tersedia untuk seniman.");
  }

  const { id } = await context.params;

  if (!isUuid(id)) {
    return errorResponse(400, "VALIDATION_ERROR", "ID layanan tidak valid.");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "VALIDATION_ERROR", "Format data tidak valid.");
  }

  const parsed = updateServiceImagesSchema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    const fields = Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        messages?.[0] ?? "Data tidak valid.",
      ]),
    );

    return errorResponse(400, "VALIDATION_ERROR", "Data gambar layanan tidak valid.", fields);
  }

  try {
    const data = await replaceDashboardServiceImages(session.user.id, id, parsed.data.imageKeys);

    revalidatePath("/");
    revalidatePath("/artist/[slug]", "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/services");

    return Response.json(
      dashboardServiceImagesResponseSchema.parse({
        ok: true,
        data,
      }),
    );
  } catch (error) {
    if (error instanceof DashboardServiceNotFoundError) {
      return errorResponse(404, "NOT_FOUND", error.message);
    }

    if (error instanceof DashboardServiceValidationError) {
      return errorResponse(400, "VALIDATION_ERROR", error.message, {
        [error.field]: error.message,
      });
    }

    console.error("Gagal menyimpan gambar layanan", error);
    return errorResponse(500, "INTERNAL", "Gagal menyimpan gambar layanan.");
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext<"/api/dashboard/services/[id]/images">,
) {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka dashboard.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Dashboard ini hanya tersedia untuk seniman.");
  }

  const { id } = await context.params;

  if (!isUuid(id)) {
    return errorResponse(400, "VALIDATION_ERROR", "ID layanan tidak valid.");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "VALIDATION_ERROR", "Format data tidak valid.");
  }

  const parsed = updateServiceImagesSchema.safeParse(body);

  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", "Data gambar layanan tidak valid.");
  }

  try {
    const data = await cleanupDashboardServiceImages(session.user.id, id, parsed.data.imageKeys);

    return Response.json(
      dashboardServiceImagesCleanupResponseSchema.parse({
        ok: true,
        data,
      }),
    );
  } catch (error) {
    if (error instanceof DashboardServiceNotFoundError) {
      return errorResponse(404, "NOT_FOUND", error.message);
    }

    console.error("Gagal membersihkan gambar layanan", error);
    return errorResponse(500, "INTERNAL", "Gagal membersihkan gambar layanan.");
  }
}
