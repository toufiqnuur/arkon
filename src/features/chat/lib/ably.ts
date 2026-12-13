import { createHttpClient, type PubSubHttpClient, type TokenParams } from "@ably/pubsub-server";

import {
  CHAT_MESSAGE_EVENT_NAME,
  chatConversationChannelName,
} from "@/features/chat/lib/realtime-channel";
import type { ChatMessage } from "@/features/chat/schema";

/** TTL token Ably; client memperbarui otomatis lewat authCallback saat mendekati kedaluwarsa. */
const CHAT_TOKEN_TTL_MS = 60 * 60 * 1000;

/**
 * Capability token client: hanya subscribe + presence pada channel percakapan.
 * Client tidak pernah publish langsung; pesan selalu lewat Route Handler.
 */
const CHAT_CLIENT_CAPABILITY = {
  "chat:conversation:*": ["subscribe", "presence"],
} satisfies TokenParams["capability"];

let httpClient: PubSubHttpClient | null = null;

function getAblyApiKey() {
  const key = process.env.ABLY_API_KEY;

  if (!key?.includes(".") || !key.includes(":")) {
    throw new Error("ABLY_API_KEY tidak valid untuk realtime chat.");
  }

  return key;
}

function getAblyHttpClient() {
  httpClient ??= createHttpClient({ key: getAblyApiKey() });

  return httpClient;
}

export async function createChatAblyTokenRequest(clientId: string) {
  return getAblyHttpClient().auth.createTokenRequest({
    clientId,
    capability: CHAT_CLIENT_CAPABILITY,
    ttl: CHAT_TOKEN_TTL_MS,
  });
}

export async function publishChatMessageToAbly(message: ChatMessage) {
  const channel = getAblyHttpClient().channels.get(
    chatConversationChannelName(message.conversationId),
  );

  await channel.publish(CHAT_MESSAGE_EVENT_NAME, { message });
}
