import { chatErrorResponse } from "@/features/chat/lib/http";
import { getBearerChatUserId } from "@/features/chat/lib/request-auth";
import { ChatAccessError, markChatConversationRead } from "@/features/chat/lib/service";
import {
  chatConversationIdParamSchema,
  markChatConversationReadResponseSchema,
} from "@/features/chat/schema";
import { getSession } from "@/lib/auth/guards";

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/conversations/[conversationId]/read">,
) {
  const session = await getSession();
  const parsedParams = chatConversationIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    return chatErrorResponse(400, "INVALID_ID", "ID percakapan tidak valid.");
  }

  const actorId = session?.user.id ?? getBearerChatUserId(request);

  if (!actorId) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka pesan.");
  }

  try {
    const readAt = await markChatConversationRead(actorId, parsedParams.data.conversationId);

    return Response.json(
      markChatConversationReadResponseSchema.parse({
        ok: true,
        data: {
          conversationId: parsedParams.data.conversationId,
          readAt: readAt.toISOString(),
        },
      }),
    );
  } catch (error) {
    if (error instanceof ChatAccessError) {
      return chatErrorResponse(error.status, error.code, error.message);
    }

    return chatErrorResponse(500, "INTERNAL", "Gagal memperbarui status baca.");
  }
}
