import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import { getAccountReviews } from "@/features/reviews/queries/queries";
import { accountReviewsResponseSchema } from "@/features/reviews/schema/account-schema";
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
    const reviews = await getAccountReviews(session.user.id);

    return Response.json(
      accountReviewsResponseSchema.parse({
        ok: true,
        data: reviews,
      }),
    );
  } catch {
    return errorResponse(500, "INTERNAL", "Gagal memuat data ulasan.");
  }
}
