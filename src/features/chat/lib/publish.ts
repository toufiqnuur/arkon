import "server-only";

import { publishChatMessageToAbly } from "@/features/chat/lib/ably";
import { signChatPublishPayload } from "@/features/chat/lib/realtime-token";
import type { ChatMessage } from "@/features/chat/schema";

export async function publishChatMessage(message: ChatMessage) {
  if (process.env.NODE_ENV !== "development") {
    try {
      await publishChatMessageToAbly(message);
    } catch (error) {
      // Fan-out realtime bersifat best-effort; pesan tetap tersimpan di database.
      console.error("Publish pesan chat ke Ably gagal.", error);
    }

    return;
  }

  const internalUrl = process.env.LOCAL_CHAT_INTERNAL_URL;

  if (!internalUrl) {
    return;
  }

  const payload = JSON.stringify({
    conversationId: message.conversationId,
    message,
  });

  try {
    await fetch(`${internalUrl}/api/chat/publish`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Arkon-Chat-Signature": signChatPublishPayload(payload),
      },
      body: payload,
      signal: AbortSignal.timeout(1500),
    });
  } catch {
    // Pesan tetap tersimpan di database ketika publisher realtime lokal unavailable.
  }
}
