import { revalidatePath } from "next/cache";
import { z } from "zod";

import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import {
  createDashboardService,
  DashboardServiceValidationError,
} from "@/features/services/lib/service";
import { getDashboardServices } from "@/features/services/queries/queries";
import {
  createServiceSchema,
  dashboardServiceCreateResponseSchema,
  dashboardServiceFilterSchema,
  dashboardServicesResponseSchema,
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

export async function GET(request: Request) {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka dashboard.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Dashboard ini hanya tersedia untuk seniman.");
  }

  const filterInput = new URL(request.url).searchParams.get("filter") ?? "all";
  const parsedFilter = dashboardServiceFilterSchema.safeParse(filterInput);

  if (!parsedFilter.success) {
    return errorResponse(400, "VALIDATION_ERROR", "Filter layanan tidak valid.");
  }

  try {
    const data = await getDashboardServices(session.user.id, parsedFilter.data);

    return Response.json(
      dashboardServicesResponseSchema.parse({
        ok: true,
        data,
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal memuat data layanan.");
  }
}

export async function POST(request: Request) {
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

  const parsed = createServiceSchema.safeParse(body);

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
    const data = await createDashboardService(session.user.id, parsed.data);

    revalidatePath("/");
    revalidatePath("/artist/[slug]", "page");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/services");

    return Response.json(
      dashboardServiceCreateResponseSchema.parse({
        ok: true,
        data,
      }),
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof DashboardServiceValidationError) {
      return errorResponse(400, "VALIDATION_ERROR", error.message, {
        [error.field]: error.message,
      });
    }

    console.error("Gagal membuat layanan", error);
    return errorResponse(500, "INTERNAL", "Gagal membuat layanan.");
  }
}
