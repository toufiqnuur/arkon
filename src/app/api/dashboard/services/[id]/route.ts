import { revalidatePath } from "next/cache";
import { z } from "zod";

import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import {
  DashboardServiceNotFoundError,
  DashboardServiceStorageError,
  DashboardServiceValidationError,
  deleteDashboardService,
  setDashboardServiceArchived,
  updateDashboardService,
} from "@/features/services/lib/service";
import {
  dashboardServiceArchiveResponseSchema,
  dashboardServiceDeleteResponseSchema,
  dashboardServiceUpdateResponseSchema,
  updateServiceArchiveSchema,
  updateServiceSchema,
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

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/dashboard/services/[id]">,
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

  const parsed = updateServiceArchiveSchema.safeParse(body);

  if (!parsed.success) {
    return errorResponse(400, "VALIDATION_ERROR", "Aksi arsip tidak valid.");
  }

  try {
    const data = await setDashboardServiceArchived(
      session.user.id,
      id,
      parsed.data.action === "archive",
    );

    revalidatePath("/");
    revalidatePath("/artist/[slug]", "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/services");

    return Response.json(
      dashboardServiceArchiveResponseSchema.parse({
        ok: true,
        data,
      }),
    );
  } catch (error) {
    if (error instanceof DashboardServiceNotFoundError) {
      return errorResponse(404, "NOT_FOUND", error.message);
    }

    console.error("Gagal memperbarui status arsip layanan", error);
    return errorResponse(500, "INTERNAL", "Gagal memperbarui status arsip layanan.");
  }
}

export async function PUT(request: Request, context: RouteContext<"/api/dashboard/services/[id]">) {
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

  const parsed = updateServiceSchema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    const fields = Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        messages?.[0] ?? "Data tidak valid.",
      ]),
    );

    return errorResponse(400, "VALIDATION_ERROR", "Periksa kembali data layanan.", fields);
  }

  try {
    const data = await updateDashboardService(session.user.id, id, parsed.data);

    revalidatePath("/");
    revalidatePath("/artist/[slug]", "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/services");

    return Response.json(
      dashboardServiceUpdateResponseSchema.parse({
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

    console.error("Gagal memperbarui layanan", error);
    return errorResponse(500, "INTERNAL", "Gagal memperbarui layanan.");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/dashboard/services/[id]">,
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

  try {
    const data = await deleteDashboardService(session.user.id, id);

    revalidatePath("/");
    revalidatePath("/artist/[slug]", "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/services");

    return Response.json(
      dashboardServiceDeleteResponseSchema.parse({
        ok: true,
        data,
      }),
    );
  } catch (error) {
    if (error instanceof DashboardServiceNotFoundError) {
      return errorResponse(404, "NOT_FOUND", error.message);
    }

    if (error instanceof DashboardServiceStorageError) {
      return errorResponse(500, "INTERNAL", error.message);
    }

    console.error("Gagal menghapus layanan", error);
    return errorResponse(500, "INTERNAL", "Gagal menghapus layanan.");
  }
}
