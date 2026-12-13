/**
 * Kontrak channel/event realtime bersama server (publisher) dan client
 * (subscriber) supaya transport Ably dan WebSocket lokal tidak drift.
 */
export const CHAT_CONVERSATION_CHANNEL_PREFIX = "chat:conversation:";
export const CHAT_MESSAGE_EVENT_NAME = "message.created";

export function chatConversationChannelName(conversationId: string) {
  return `${CHAT_CONVERSATION_CHANNEL_PREFIX}${conversationId}`;
}
