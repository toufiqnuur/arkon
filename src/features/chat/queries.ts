import "server-only";

import { desc, eq, inArray, sql } from "drizzle-orm";
import {
  createChatConversationForUser,
  getChatConversationAccess,
} from "@/features/chat/lib/service";
import type {
  ChatConversation,
  ChatConversationsData,
  ChatMessagesData,
} from "@/features/chat/schema";
import {
  chatConversationSchema,
  chatConversationsDataSchema,
  chatMessageSchema,
  chatMessagesDataSchema,
} from "@/features/chat/schema";
import { db } from "@/lib/db/client";
import { artistPages, categories, conversations, messages, user } from "@/lib/db/schema";

interface ConversationRow {
  id: string;
  customerId: string;
  artistOwnerId: string;
  artistPageId: string;
  artistSlug: string;
  artistDisplayName: string;
  categoryName: string | null;
  city: string | null;
  region: string | null;
  lastMessageId: string | null;
  lastMessageBody: string | null;
  lastMessageSenderId: string | null;
  lastMessageCreatedAt: Date | string | null;
  unreadCount: number;
  lastMessageAt: Date;
  createdAt: Date;
}

function conversationProjection(actorId: string) {
  return {
    id: conversations.id,
    customerId: conversations.userId,
    artistOwnerId: artistPages.userId,
    artistPageId: artistPages.id,
    artistSlug: artistPages.slug,
    artistDisplayName: artistPages.displayName,
    categoryName: categories.name,
    city: artistPages.city,
    region: artistPages.region,
    lastMessageId: sql<string | null>`(
      select ${messages.id}
      from ${messages}
      where ${messages.conversationId} = ${conversations.id}
      order by ${messages.createdAt} desc
      limit 1
    )`,
    lastMessageBody: sql<string | null>`(
      select ${messages.body}
      from ${messages}
      where ${messages.conversationId} = ${conversations.id}
      order by ${messages.createdAt} desc
      limit 1
    )`,
    lastMessageSenderId: sql<string | null>`(
      select ${messages.senderId}
      from ${messages}
      where ${messages.conversationId} = ${conversations.id}
      order by ${messages.createdAt} desc
      limit 1
    )`,
    lastMessageCreatedAt: sql<Date | null>`(
      select ${messages.createdAt}
      from ${messages}
      where ${messages.conversationId} = ${conversations.id}
      order by ${messages.createdAt} desc
      limit 1
    )`,
    unreadCount: sql<number>`(
      select count(*)::int
      from ${messages}
      where ${messages.conversationId} = ${conversations.id}
        and ${messages.senderId} <> ${actorId}
        and ${messages.createdAt} > case
          when ${conversations.userId} = ${actorId}
            then ${conversations.userLastReadAt}
          else ${conversations.artistLastReadAt}
        end
    )`,
    lastMessageAt: conversations.lastMessageAt,
    createdAt: conversations.createdAt,
  };
}

function normalizeImageUrl(value: string | null) {
  if (!value) {
    return null;
  }

  try {
    return new URL(value).toString();
  } catch {
    return null;
  }
}

async function mapConversationRows(
  rows: ConversationRow[],
  actorRole: "user" | "artist",
): Promise<ChatConversation[]> {
  if (rows.length === 0) {
    return [];
  }

  const userIds = Array.from(new Set(rows.flatMap((row) => [row.customerId, row.artistOwnerId])));
  const userRows = await db
    .select({
      id: user.id,
      name: user.name,
      image: user.image,
    })
    .from(user)
    .where(inArray(user.id, userIds));
  const usersById = new Map(userRows.map((row) => [row.id, row]));

  return rows.map((row) => {
    const participantUserId = actorRole === "user" ? row.artistOwnerId : row.customerId;
    const participant = usersById.get(participantUserId);
    const participantName =
      actorRole === "user" ? row.artistDisplayName : (participant?.name ?? "Pengguna");

    return chatConversationSchema.parse({
      id: row.id,
      participant: {
        id: participantUserId,
        name: participantName,
        imageUrl: normalizeImageUrl(participant?.image ?? null),
      },
      artist: {
        id: row.artistPageId,
        slug: row.artistSlug,
        displayName: row.artistDisplayName,
        categoryName: row.categoryName,
        city: row.city,
        region: row.region,
      },
      lastMessage:
        row.lastMessageId &&
        row.lastMessageBody &&
        row.lastMessageSenderId &&
        row.lastMessageCreatedAt
          ? chatMessageSchema.parse({
              id: row.lastMessageId,
              conversationId: row.id,
              senderId: row.lastMessageSenderId,
              body: row.lastMessageBody,
              createdAt: new Date(row.lastMessageCreatedAt).toISOString(),
            })
          : null,
      unreadCount: row.unreadCount,
      lastMessageAt: row.lastMessageAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    });
  });
}

export async function getChatConversations(
  actorId: string,
  actorRole: "user" | "artist",
): Promise<ChatConversationsData> {
  const accessFilter =
    actorRole === "user" ? eq(conversations.userId, actorId) : eq(artistPages.userId, actorId);

  const rows = await db
    .select(conversationProjection(actorId))
    .from(conversations)
    .innerJoin(artistPages, eq(artistPages.id, conversations.artistPageId))
    .leftJoin(categories, eq(categories.id, artistPages.categoryId))
    .where(accessFilter)
    .orderBy(desc(conversations.lastMessageAt));

  const mapped = await mapConversationRows(rows, actorRole);

  return chatConversationsDataSchema.parse({ conversations: mapped });
}

export async function getChatConversation(
  actorId: string,
  actorRole: "user" | "artist",
  conversationId: string,
): Promise<ChatConversation> {
  await getChatConversationAccess(actorId, conversationId);

  const [row] = await db
    .select(conversationProjection(actorId))
    .from(conversations)
    .innerJoin(artistPages, eq(artistPages.id, conversations.artistPageId))
    .leftJoin(categories, eq(categories.id, artistPages.categoryId))
    .where(eq(conversations.id, conversationId))
    .limit(1);

  if (!row) {
    throw new Error("Percakapan tidak ditemukan.");
  }

  const [conversation] = await mapConversationRows([row], actorRole);

  if (!conversation) {
    throw new Error("Percakapan tidak ditemukan.");
  }

  return conversation;
}

export async function getChatMessages(
  actorId: string,
  conversationId: string,
): Promise<ChatMessagesData> {
  await getChatConversationAccess(actorId, conversationId);

  const rows = await db
    .select({
      id: messages.id,
      conversationId: messages.conversationId,
      senderId: messages.senderId,
      body: messages.body,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt))
    .limit(100);

  const parsed = rows.reverse().map((message) =>
    chatMessageSchema.parse({
      ...message,
      createdAt: message.createdAt.toISOString(),
    }),
  );

  return chatMessagesDataSchema.parse({ messages: parsed });
}

export async function createChatConversation(
  actorId: string,
  artistSlug: string,
): Promise<ChatConversation> {
  const conversationId = await createChatConversationForUser(actorId, artistSlug);

  return getChatConversation(actorId, "user", conversationId);
}
