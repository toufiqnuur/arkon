import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import { getAccountProfile } from "@/features/auth/queries/queries";
import { accountProfileResponseSchema } from "@/features/auth/schema";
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
    return errorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka akun.");
  }

  if (session.user.role !== "user") {
    return errorResponse(403, "FORBIDDEN", "Area akun hanya tersedia untuk pengguna biasa.");
  }

  try {
    const profile = await getAccountProfile(session.user.id);

    return Response.json(
      accountProfileResponseSchema.parse({
        ok: true,
        data: profile,
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal memuat data profil.");
  }
}
