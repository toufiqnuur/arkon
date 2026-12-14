import { queryOptions } from "@tanstack/react-query";

import type {
  ChatAblyTokenRequest,
  ChatConversation,
  ChatConversationsData,
  ChatMessage,
  ChatMessagesData,
  CreateChatConversationInput,
  SendChatMessageInput,
} from "@/features/chat/schema";
import {
  chatAblyTokenResponseSchema,
  chatConversationResponseSchema,
  chatConversationsResponseSchema,
  chatErrorResponseSchema,
  chatMessagesResponseSchema,
  chatRealtimeTokenResponseSchema,
  createChatConversationResponseSchema,
  markChatConversationReadResponseSchema,
  sendChatMessageResponseSchema,
} from "@/features/chat/schema";

export const chatConversationsQueryKey = ["chat", "conversations"] as const;
export const chatMessagesQueryKey = ["chat", "messages"] as const;

function readError(payload: unknown, fallback: string) {
  const error = chatErrorResponseSchema.safeParse(payload);

  return error.success ? error.data.error.message : fallback;
}

async function requestJson(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    credentials: "include",
    ...init,
  });
  const rawBody = await response.text();
  let payload: unknown = null;

  try {
    payload = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(readError(payload, "Permintaan chat gagal diproses."));
  }

  return payload;
}

export async function fetchChatConversations(): Promise<ChatConversationsData> {
  const payload = await requestJson("/api/conversations");

  return chatConversationsResponseSchema.parse(payload).data;
}

export async function fetchChatConversation(conversationId: string): Promise<ChatConversation> {
  const payload = await requestJson(`/api/conversations/${conversationId}`);

  return chatConversationResponseSchema.parse(payload).data;
}

export async function fetchChatMessages(conversationId: string): Promise<ChatMessagesData> {
  const payload = await requestJson(`/api/conversations/${conversationId}/messages`);

  return chatMessagesResponseSchema.parse(payload).data;
}

export async function sendChatMessage(
  conversationId: string,
  input: SendChatMessageInput,
): Promise<ChatMessage> {
  const payload = await requestJson(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return sendChatMessageResponseSchema.parse(payload).data.message;
}

export async function createChatConversation(
  input: CreateChatConversationInput,
): Promise<ChatConversation> {
  const payload = await requestJson("/api/conversations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return createChatConversationResponseSchema.parse(payload).data.conversation;
}

export async function markChatConversationRead(conversationId: string) {
  const payload = await requestJson(`/api/conversations/${conversationId}/read`, {
    method: "POST",
  });

  return markChatConversationReadResponseSchema.parse(payload).data;
}

export async function fetchChatRealtimeToken() {
  const payload = await requestJson("/api/chat/token");

  return chatRealtimeTokenResponseSchema.parse(payload).data;
}

export async function fetchChatAblyTokenRequest(): Promise<ChatAblyTokenRequest> {
  const payload = await requestJson("/api/chat/ably/token");

  return chatAblyTokenResponseSchema.parse(payload).data;
}

export const chatConversationsQueryOptions = queryOptions({
  queryKey: chatConversationsQueryKey,
  queryFn: fetchChatConversations,
  staleTime: 15_000,
  refetchOnWindowFocus: false,
});

export function chatMessagesQueryOptions(conversationId: string) {
  return queryOptions({
    queryKey: [...chatMessagesQueryKey, conversationId],
    queryFn: () => fetchChatMessages(conversationId),
    staleTime: 10_000,
    refetchOnWindowFocus: false,
  });
}
