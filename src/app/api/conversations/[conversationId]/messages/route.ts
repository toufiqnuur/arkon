import { chatErrorResponse, readJsonBody } from "@/features/chat/lib/http";
import { publishChatMessage } from "@/features/chat/lib/publish";
import { getBearerChatUserId } from "@/features/chat/lib/request-auth";
import { ChatAccessError, sendChatMessage } from "@/features/chat/lib/service";
import { getChatMessages } from "@/features/chat/queries/queries";
import {
  chatConversationIdParamSchema,
  chatMessagesResponseSchema,
  sendChatMessageRequestSchema,
  sendChatMessageResponseSchema,
} from "@/features/chat/schema";
import { getSession } from "@/lib/auth/guards";

async function resolveActorId(request: Request) {
  const session = await getSession();

  return session?.user.id ?? getBearerChatUserId(request);
}

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/conversations/[conversationId]/messages">,
) {
  const parsedParams = chatConversationIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    return chatErrorResponse(400, "INVALID_ID", "ID percakapan tidak valid.");
  }

  const actorId = await resolveActorId(request);

  if (!actorId) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka pesan.");
  }

  try {
    const messages = await getChatMessages(actorId, parsedParams.data.conversationId);

    return Response.json(
      chatMessagesResponseSchema.parse({
        ok: true,
        data: messages,
      }),
    );
  } catch (error) {
    if (error instanceof ChatAccessError) {
      return chatErrorResponse(error.status, error.code, error.message);
    }

    return chatErrorResponse(500, "INTERNAL", "Gagal memuat pesan.");
  }
}

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/conversations/[conversationId]/messages">,
) {
  const parsedParams = chatConversationIdParamSchema.safeParse(await params);

  if (!parsedParams.success) {
    return chatErrorResponse(400, "INVALID_ID", "ID percakapan tidak valid.");
  }

  const actorId = await resolveActorId(request);

  if (!actorId) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka pesan.");
  }

  const body = await readJsonBody(request);

  if (!body.success) {
    return chatErrorResponse(400, "INVALID_INPUT", "Body permintaan harus berupa JSON.");
  }

  const parsedBody = sendChatMessageRequestSchema.safeParse(body.data);

  if (!parsedBody.success) {
    return chatErrorResponse(
      400,
      "INVALID_INPUT",
      "Pesan tidak valid.",
      parsedBody.error.flatten().fieldErrors,
    );
  }

  try {
    const message = await sendChatMessage(
      actorId,
      parsedParams.data.conversationId,
      parsedBody.data.body,
    );

    await publishChatMessage(message);

    return Response.json(
      sendChatMessageResponseSchema.parse({
        ok: true,
        data: { message },
      }),
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ChatAccessError) {
      return chatErrorResponse(error.status, error.code, error.message);
    }

    return chatErrorResponse(500, "INTERNAL", "Gagal mengirim pesan.");
  }
}
