"use client";

import {
  type ConnectionStateChange,
  createClient,
  type InboundMessage,
  type PubSubClient,
} from "@ably/pubsub-device";
import { useEffect, useRef, useState } from "react";
import {
  CHAT_MESSAGE_EVENT_NAME,
  chatConversationChannelName,
} from "@/features/chat/lib/realtime-channel";
import { fetchChatAblyTokenRequest } from "@/features/chat/queries/client-queries";
import { type ChatMessage, chatRealtimeChannelMessageSchema } from "@/features/chat/schema";

import type { ChatRealtimeStatus } from "./use-chat-realtime";

/**
 * Transport realtime production berbasis Ably dengan token auth dari
 * `/api/chat/ably/token` (clientId = id user yang masuk). Kontrak event Zod
 * sama dengan transport WebSocket lokal development.
 */
export function useChatAblyRealtime(
  conversationId: string | null,
  onMessage: (message: ChatMessage) => void,
) {
  const [status, setStatus] = useState<ChatRealtimeStatus>("connecting");
  const clientRef = useRef<PubSubClient | null>(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      setStatus("unsupported");
      return;
    }

    const client = createClient({
      authCallback: async (_tokenParams, callback) => {
        try {
          callback(null, await fetchChatAblyTokenRequest());
        } catch (error) {
          callback(error instanceof Error ? error.message : "REALTIME_AUTH_FAILED", null);
        }
      },
    });
    clientRef.current = client;

    function handleConnectionStateChange(change: ConnectionStateChange) {
      switch (change.current) {
        case "connected": {
          setStatus("connected");
          break;
        }
        case "disconnected":
        case "suspended": {
          // Ably mencoba ulang koneksi secara otomatis.
          setStatus("reconnecting");
          break;
        }
        case "closing":
        case "closed":
        case "failed": {
          setStatus("offline");
          break;
        }
        default: {
          setStatus("connecting");
          break;
        }
      }
    }

    client.connection.on(handleConnectionStateChange);

    return () => {
      client.connection.off(handleConnectionStateChange);
      client.close();
      clientRef.current = null;
    };
  }, []);

  useEffect(() => {
    const client = clientRef.current;

    if (!client || !conversationId) {
      return;
    }

    // Channel secara implisit attach saat koneksi siap, jadi subscribe boleh
    // dilakukan sebelum status connected.
    const channel = client.channels.get(chatConversationChannelName(conversationId));

    function handleMessage(message: InboundMessage) {
      const parsed = chatRealtimeChannelMessageSchema.safeParse(message.data);

      if (parsed.success) {
        onMessageRef.current(parsed.data.message);
      }
    }

    void channel.subscribe(CHAT_MESSAGE_EVENT_NAME, handleMessage).catch(() => {
      setStatus("reconnecting");
    });

    return () => {
      channel.unsubscribe(CHAT_MESSAGE_EVENT_NAME, handleMessage);
      void channel.detach().catch(() => undefined);
    };
  }, [conversationId]);

  return status;
}
