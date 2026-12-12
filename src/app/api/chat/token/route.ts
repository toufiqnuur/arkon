import { chatErrorResponse } from "@/features/chat/lib/http";
import { createRealtimeToken } from "@/features/chat/lib/realtime-token";
import { chatRealtimeTokenResponseSchema } from "@/features/chat/schema";
import { getSession } from "@/lib/auth/guards";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka koneksi realtime.");
  }

  const { token, expiresAt } = createRealtimeToken(session.user.id);

  return Response.json(
    chatRealtimeTokenResponseSchema.parse({
      ok: true,
      data: {
        token,
        expiresAt: expiresAt.toISOString(),
      },
    }),
  );
}
