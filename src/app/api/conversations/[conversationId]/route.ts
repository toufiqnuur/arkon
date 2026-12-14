import { chatErrorResponse } from "@/features/chat/lib/http";
import { getBearerChatUserId } from "@/features/chat/lib/request-auth";
import { ChatAccessError, getChatConversationAccess } from "@/features/chat/lib/service";
import { getChatConversation } from "@/features/chat/queries/queries";
import {
  chatConversationIdParamSchema,
  chatConversationResponseSchema,
} from "@/features/chat/schema";
import { getSession } from "@/lib/auth/guards";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/conversations/[conversationId]">,
) {
  const session = await getSession();
  const parsedParams = chatConversationIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    return chatErrorResponse(400, "INVALID_ID", "ID percakapan tidak valid.");
  }

  const actorId = session?.user.id ?? getBearerChatUserId(request);

  if (!actorId) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka percakapan.");
  }

  try {
    const access = await getChatConversationAccess(actorId, parsedParams.data.conversationId);
    const conversation = await getChatConversation(
      actorId,
      access.participantRole,
      parsedParams.data.conversationId,
    );

    return Response.json(
      chatConversationResponseSchema.parse({
        ok: true,
        data: conversation,
      }),
    );
  } catch (error) {
    if (error instanceof ChatAccessError) {
      return chatErrorResponse(error.status, error.code, error.message);
    }

    return chatErrorResponse(500, "INTERNAL", "Gagal memuat percakapan.");
  }
}
