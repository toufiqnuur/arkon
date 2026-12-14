import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import { getDashboardProfile } from "@/features/auth/queries/queries";
import { dashboardProfileResponseSchema } from "@/features/auth/schema";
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
    const profile = await getDashboardProfile(session.user.id);

    return Response.json(
      dashboardProfileResponseSchema.parse({
        ok: true,
        data: profile,
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal memuat data profil.");
  }
}
