import "server-only";

import { and, eq } from "drizzle-orm";

import { chatMessageSchema } from "@/features/chat/schema";
import { db, getPoolDb } from "@/lib/db/client";
import { artistPages, conversations, messages } from "@/lib/db/schema";

export type ChatParticipantRole = "user" | "artist";

export class ChatAccessError extends Error {
  constructor(
    message: string,
    readonly status: 403 | 404,
    readonly code: "FORBIDDEN" | "NOT_FOUND",
  ) {
    super(message);
    this.name = "ChatAccessError";
  }
}

interface ConversationAccess {
  conversationId: string;
  participantRole: ChatParticipantRole;
}

export async function getChatConversationAccess(
  actorId: string,
  conversationId: string,
): Promise<ConversationAccess> {
  const [row] = await db
    .select({
      conversationId: conversations.id,
      customerId: conversations.userId,
      artistId: artistPages.userId,
    })
    .from(conversations)
    .innerJoin(artistPages, eq(artistPages.id, conversations.artistPageId))
    .where(eq(conversations.id, conversationId))
    .limit(1);

  if (!row) {
    throw new ChatAccessError("Percakapan tidak ditemukan.", 404, "NOT_FOUND");
  }

  if (row.customerId === actorId) {
    return { conversationId: row.conversationId, participantRole: "user" };
  }

  if (row.artistId === actorId) {
    return { conversationId: row.conversationId, participantRole: "artist" };
  }

  throw new ChatAccessError("Anda tidak memiliki akses ke percakapan ini.", 403, "FORBIDDEN");
}

export async function createChatConversationForUser(actorId: string, artistSlug: string) {
  const [artist] = await db
    .select({
      id: artistPages.id,
      ownerId: artistPages.userId,
    })
    .from(artistPages)
    .where(and(eq(artistPages.slug, artistSlug), eq(artistPages.isPublished, true)))
    .limit(1);

  if (!artist) {
    throw new ChatAccessError("Seniman tidak ditemukan.", 404, "NOT_FOUND");
  }

  if (artist.ownerId === actorId) {
    throw new ChatAccessError(
      "Anda tidak dapat memulai percakapan dengan halaman Anda sendiri.",
      403,
      "FORBIDDEN",
    );
  }

  return getPoolDb().transaction(async (tx) => {
    const [created] = await tx
      .insert(conversations)
      .values({
        userId: actorId,
        artistPageId: artist.id,
      })
      .onConflictDoNothing({
        target: [conversations.userId, conversations.artistPageId],
      })
      .returning({ id: conversations.id });

    if (created) {
      return created.id;
    }

    const [existing] = await tx
      .select({ id: conversations.id })
      .from(conversations)
      .where(and(eq(conversations.userId, actorId), eq(conversations.artistPageId, artist.id)))
      .limit(1);

    if (!existing) {
      throw new ChatAccessError("Percakapan tidak ditemukan.", 404, "NOT_FOUND");
    }

    return existing.id;
  });
}

export async function sendChatMessage(actorId: string, conversationId: string, body: string) {
  return getPoolDb().transaction(async (tx) => {
    const [conversation] = await tx
      .select({
        id: conversations.id,
        customerId: conversations.userId,
        artistId: artistPages.userId,
      })
      .from(conversations)
      .innerJoin(artistPages, eq(artistPages.id, conversations.artistPageId))
      .where(eq(conversations.id, conversationId))
      .limit(1);

    if (!conversation) {
      throw new ChatAccessError("Percakapan tidak ditemukan.", 404, "NOT_FOUND");
    }

    const participantRole: ChatParticipantRole | null =
      conversation.customerId === actorId
        ? "user"
        : conversation.artistId === actorId
          ? "artist"
          : null;

    if (!participantRole) {
      throw new ChatAccessError("Anda tidak memiliki akses ke percakapan ini.", 403, "FORBIDDEN");
    }

    const [insertedMessage] = await tx
      .insert(messages)
      .values({
        conversationId,
        senderId: actorId,
        body,
      })
      .returning();

    if (!insertedMessage) {
      throw new Error("Pesan tidak dapat disimpan.");
    }

    await tx
      .update(conversations)
      .set(
        participantRole === "user"
          ? {
              lastMessageAt: insertedMessage.createdAt,
              userLastReadAt: insertedMessage.createdAt,
            }
          : {
              lastMessageAt: insertedMessage.createdAt,
              artistLastReadAt: insertedMessage.createdAt,
            },
      )
      .where(eq(conversations.id, conversationId));

    return chatMessageSchema.parse({
      ...insertedMessage,
      createdAt: insertedMessage.createdAt.toISOString(),
    });
  });
}

export async function markChatConversationRead(actorId: string, conversationId: string) {
  const access = await getChatConversationAccess(actorId, conversationId);
  const readAt = new Date();

  await db
    .update(conversations)
    .set(
      access.participantRole === "user" ? { userLastReadAt: readAt } : { artistLastReadAt: readAt },
    )
    .where(eq(conversations.id, conversationId));

  return readAt;
}
