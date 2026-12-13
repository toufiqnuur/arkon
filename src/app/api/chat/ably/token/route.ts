import { createChatAblyTokenRequest } from "@/features/chat/lib/ably";
import { chatErrorResponse } from "@/features/chat/lib/http";
import { chatAblyTokenResponseSchema } from "@/features/chat/schema";
import { getSession } from "@/lib/auth/guards";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka koneksi realtime.");
  }

  const tokenRequest = await createChatAblyTokenRequest(session.user.id);

  return Response.json(chatAblyTokenResponseSchema.parse({ ok: true, data: tokenRequest }));
}
