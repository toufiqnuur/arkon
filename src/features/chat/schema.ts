import { z } from "zod";

const chatIdSchema = z.uuid("ID chat tidak valid");

export const chatMessageSchema = z
  .object({
    id: chatIdSchema,
    conversationId: chatIdSchema,
    senderId: chatIdSchema,
    body: z.string().min(1),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "ChatMessage" });

export const chatParticipantSchema = z
  .object({
    id: chatIdSchema,
    name: z.string().min(1),
    imageUrl: z.url().nullable(),
  })
  .meta({ id: "ChatParticipant" });

export const chatArtistSummarySchema = z
  .object({
    id: chatIdSchema,
    slug: z.string().min(1),
    displayName: z.string().min(1),
    categoryName: z.string().nullable(),
    city: z.string().nullable(),
    region: z.string().nullable(),
  })
  .meta({ id: "ChatArtistSummary" });

export const chatConversationSchema = z
  .object({
    id: chatIdSchema,
    participant: chatParticipantSchema,
    artist: chatArtistSummarySchema,
    lastMessage: chatMessageSchema.nullable(),
    unreadCount: z.number().int().nonnegative(),
    lastMessageAt: z.iso.datetime(),
    createdAt: z.iso.datetime(),
  })
  .meta({ id: "ChatConversation" });

export const chatConversationsDataSchema = z
  .object({
    conversations: z.array(chatConversationSchema),
  })
  .meta({ id: "ChatConversationsData" });

export const chatMessagesDataSchema = z
  .object({
    messages: z.array(chatMessageSchema),
  })
  .meta({ id: "ChatMessagesData" });

export const chatConversationResponseSchema = z
  .object({
    ok: z.literal(true),
    data: chatConversationSchema,
  })
  .meta({ id: "ChatConversationResponse" });

export const chatConversationsResponseSchema = z
  .object({
    ok: z.literal(true),
    data: chatConversationsDataSchema,
  })
  .meta({ id: "ChatConversationsResponse" });

export const chatMessagesResponseSchema = z
  .object({
    ok: z.literal(true),
    data: chatMessagesDataSchema,
  })
  .meta({ id: "ChatMessagesResponse" });

export const sendChatMessageRequestSchema = z
  .object({
    body: z.string().trim().min(1, "Pesan tidak boleh kosong").max(4000, "Pesan terlalu panjang"),
  })
  .strict()
  .meta({ id: "SendChatMessageRequest" });

export const sendChatMessageResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      message: chatMessageSchema,
    }),
  })
  .meta({ id: "SendChatMessageResponse" });

export const createChatConversationRequestSchema = z
  .object({
    artistSlug: z
      .string()
      .trim()
      .min(1, "Seniman wajib dipilih")
      .max(128)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug seniman tidak valid"),
  })
  .strict()
  .meta({ id: "CreateChatConversationRequest" });

export const createChatConversationResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      conversation: chatConversationSchema,
    }),
  })
  .meta({ id: "CreateChatConversationResponse" });

export const markChatConversationReadResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      conversationId: chatIdSchema,
      readAt: z.iso.datetime(),
    }),
  })
  .meta({ id: "MarkChatConversationReadResponse" });

export const chatRealtimeTokenResponseSchema = z
  .object({
    ok: z.literal(true),
    data: z.object({
      token: z.string().min(1),
      expiresAt: z.iso.datetime(),
    }),
  })
  .meta({ id: "ChatRealtimeTokenResponse" });

export const chatAblyTokenRequestSchema = z
  .object({
    keyName: z.string().min(1),
    clientId: z.string().min(1).optional(),
    nonce: z.string().min(1),
    timestamp: z.number().int().positive(),
    mac: z.string().min(1),
    capability: z.string().min(1),
    ttl: z.number().int().positive().optional(),
  })
  .meta({ id: "ChatAblyTokenRequest" });

export const chatAblyTokenResponseSchema = z
  .object({
    ok: z.literal(true),
    data: chatAblyTokenRequestSchema,
  })
  .meta({ id: "ChatAblyTokenResponse" });

/** Payload event `message.created` pada channel Ably `chat:conversation:{id}`. */
export const chatRealtimeChannelMessageSchema = z
  .object({
    message: chatMessageSchema,
  })
  .meta({ id: "ChatRealtimeChannelMessage" });

export const chatErrorResponseSchema = z
  .object({
    ok: z.literal(false),
    error: z.object({
      code: z.string().min(1),
      message: z.string().min(1),
      fields: z.record(z.string(), z.array(z.string())).optional(),
    }),
  })
  .meta({ id: "ChatErrorResponse" });

export const chatConversationIdParamSchema = z
  .object({
    conversationId: chatIdSchema,
  })
  .meta({ id: "ChatConversationIdParam" });

export const chatRealtimeClientEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("conversation.subscribe"),
    conversationId: chatIdSchema,
  }),
  z.object({
    type: z.literal("ping"),
  }),
]);

export const chatRealtimeServerEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("ready"),
  }),
  z.object({
    type: z.literal("conversation.subscribed"),
    conversationId: chatIdSchema,
  }),
  z.object({
    type: z.literal("message.created"),
    message: chatMessageSchema,
  }),
  z.object({
    type: z.literal("error"),
    code: z.string().min(1),
    message: z.string().min(1),
  }),
  z.object({
    type: z.literal("pong"),
  }),
]);

export const chatInternalPublishEventSchema = z
  .object({
    conversationId: chatIdSchema,
    message: chatMessageSchema,
  })
  .strict();

export const realtimeTokenPayloadSchema = z
  .object({
    aud: z.literal("arkon-chat-local"),
    sub: chatIdSchema,
    exp: z.number().int().positive(),
  })
  .meta({ id: "RealtimeTokenPayload" });

export type ChatMessage = z.output<typeof chatMessageSchema>;
export type ChatParticipant = z.output<typeof chatParticipantSchema>;
export type ChatArtistSummary = z.output<typeof chatArtistSummarySchema>;
export type ChatConversation = z.output<typeof chatConversationSchema>;
export type ChatConversationsData = z.output<typeof chatConversationsDataSchema>;
export type ChatMessagesData = z.output<typeof chatMessagesDataSchema>;
export type SendChatMessageInput = z.input<typeof sendChatMessageRequestSchema>;
export type CreateChatConversationInput = z.input<typeof createChatConversationRequestSchema>;
export type ChatRealtimeClientEvent = z.output<typeof chatRealtimeClientEventSchema>;
export type ChatRealtimeServerEvent = z.output<typeof chatRealtimeServerEventSchema>;
export type ChatAblyTokenRequest = z.output<typeof chatAblyTokenRequestSchema>;
export type ChatRealtimeChannelMessage = z.output<typeof chatRealtimeChannelMessageSchema>;
export type ChatInternalPublishEvent = z.output<typeof chatInternalPublishEventSchema>;
export type RealtimeTokenPayload = z.output<typeof realtimeTokenPayloadSchema>;
