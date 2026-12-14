import { chatErrorResponse, readJsonBody } from "@/features/chat/lib/http";
import { ChatAccessError } from "@/features/chat/lib/service";
import { createChatConversation, getChatConversations } from "@/features/chat/queries/queries";
import {
  chatConversationsResponseSchema,
  createChatConversationRequestSchema,
  createChatConversationResponseSchema,
} from "@/features/chat/schema";
import { getSession } from "@/lib/auth/guards";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka pesan.");
  }

  const role = session.user.role;

  if (!role) {
    return chatErrorResponse(403, "FORBIDDEN", "Pilih jenis akun sebelum membuka pesan.");
  }

  try {
    const conversations = await getChatConversations(session.user.id, role);

    return Response.json(
      chatConversationsResponseSchema.parse({
        ok: true,
        data: conversations,
      }),
    );
  } catch {
    return chatErrorResponse(500, "INTERNAL", "Gagal memuat percakapan.");
  }
}

export async function POST(request: Request) {
  const session = await getSession();

  if (!session) {
    return chatErrorResponse(401, "UNAUTHORIZED", "Silakan masuk untuk membuka pesan.");
  }

  if (session.user.role !== "user") {
    return chatErrorResponse(403, "FORBIDDEN", "Hanya pengunjung yang dapat memulai percakapan.");
  }

  const body = await readJsonBody(request);

  if (!body.success) {
    return chatErrorResponse(400, "INVALID_INPUT", "Body permintaan harus berupa JSON.");
  }

  const parsed = createChatConversationRequestSchema.safeParse(body.data);

  if (!parsed.success) {
    return chatErrorResponse(
      400,
      "INVALID_INPUT",
      "Permintaan percakapan tidak valid.",
      parsed.error.flatten().fieldErrors,
    );
  }

  try {
    const conversation = await createChatConversation(session.user.id, parsed.data.artistSlug);

    return Response.json(
      createChatConversationResponseSchema.parse({
        ok: true,
        data: { conversation },
      }),
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ChatAccessError) {
      return chatErrorResponse(error.status, error.code, error.message);
    }

    return chatErrorResponse(500, "INTERNAL", "Gagal membuat percakapan.");
  }
}
