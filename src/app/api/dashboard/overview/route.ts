import { getDashboardOverview } from "@/features/artists/queries/queries";
import {
  dashboardErrorResponseSchema,
  dashboardOverviewResponseSchema,
} from "@/features/artists/schema/dashboard-schema";
import { getSession } from "@/lib/auth/guards";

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

export async function GET() {
  const session = await getSession();

  if (!session) {
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka dashboard.");
  }

  if (session.user.role !== "artist") {
    return errorResponse(403, "FORBIDDEN", "Dashboard ini hanya tersedia untuk seniman.");
  }

  try {
    const overview = await getDashboardOverview(session.user.id);

    return Response.json(
      dashboardOverviewResponseSchema.parse({
        ok: true,
        data: overview,
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal memuat data dashboard.");
  }
}
