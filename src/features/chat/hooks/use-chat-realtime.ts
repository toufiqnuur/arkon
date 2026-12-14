"use client";

import { useEffect, useRef, useState } from "react";

import { fetchChatRealtimeToken } from "@/features/chat/queries/client-queries";
import type { ChatMessage } from "@/features/chat/schema";
import { chatRealtimeServerEventSchema } from "@/features/chat/schema";

import { useChatAblyRealtime } from "./use-chat-ably";

export type ChatRealtimeStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "offline"
  | "unsupported";

/**
 * Transport realtime chat: WebSocket lokal saat development, Ably saat production.
 * Keduanya memakai kontrak event Zod yang sama, sehingga UI tidak berubah.
 */
export function useChatRealtime(
  conversationId: string | null,
  onMessage: (message: ChatMessage) => void,
) {
  const localStatus = useLocalWebSocketRealtime(conversationId, onMessage);
  const ablyStatus = useChatAblyRealtime(conversationId, onMessage);

  return process.env.NODE_ENV === "development" ? localStatus : ablyStatus;
}

/**
 * Transport realtime lokal berbasis WebSocket, khusus development tanpa
 * dependensi eksternal. Production memakai Ably lewat useChatAblyRealtime.
 */
function useLocalWebSocketRealtime(
  conversationId: string | null,
  onMessage: (message: ChatMessage) => void,
) {
  const [status, setStatus] = useState<ChatRealtimeStatus>("connecting");
  const reconnectAttemptRef = useRef(0);
  const onMessageRef = useRef(onMessage);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") {
      setStatus("unsupported");
      return;
    }

    let disposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    function scheduleReconnect() {
      if (disposed) {
        return;
      }

      setStatus("reconnecting");
      const delay = Math.min(1000 * 2 ** reconnectAttemptRef.current, 10_000);
      reconnectAttemptRef.current += 1;
      reconnectTimer = setTimeout(() => void connect(), delay);
    }

    async function connect() {
      setStatus(reconnectAttemptRef.current === 0 ? "connecting" : "reconnecting");

      try {
        const { token } = await fetchChatRealtimeToken();

        if (disposed) {
          return;
        }

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const url = new URL(`${protocol}//${window.location.host}/api/chat/ws`);
        url.searchParams.set("token", token);
        const socket = new WebSocket(url);
        socketRef.current = socket;

        socket.addEventListener("open", () => {
          reconnectAttemptRef.current = 0;
          setStatus("connected");
        });

        socket.addEventListener("message", (event) => {
          if (typeof event.data !== "string") {
            return;
          }

          try {
            const parsed = chatRealtimeServerEventSchema.safeParse(JSON.parse(event.data));

            if (parsed.success && parsed.data.type === "message.created") {
              onMessageRef.current(parsed.data.message);
            }
          } catch {
            return;
          }
        });

        socket.addEventListener("close", () => {
          if (socketRef.current === socket) {
            socketRef.current = null;
          }

          scheduleReconnect();
        });

        socket.addEventListener("error", () => {
          socket.close();
        });
      } catch {
        setStatus("offline");
        scheduleReconnect();
      }
    }

    void connect();

    return () => {
      disposed = true;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== "connected" || !conversationId) {
      return;
    }

    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return;
    }

    socket.send(
      JSON.stringify({
        type: "conversation.subscribe",
        conversationId,
      }),
    );
  }, [conversationId, status]);

  return status;
}
