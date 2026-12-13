import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createChatAblyTokenRequest } from "@/features/chat/lib/ably";
import {
  CHAT_MESSAGE_EVENT_NAME,
  chatConversationChannelName,
} from "@/features/chat/lib/realtime-channel";
import {
  chatAblyTokenRequestSchema,
  chatRealtimeChannelMessageSchema,
} from "@/features/chat/schema";

const originalApiKey = process.env.ABLY_API_KEY;
const testApiKey = "testapp.key12345:supersecretvalue";
const userId = "a0aa8887-c57f-41f1-8c3e-0b3d6d26cca4";
const conversationId = "30000000-0000-4000-8000-000000000001";

beforeEach(() => {
  process.env.ABLY_API_KEY = testApiKey;
});

afterEach(() => {
  if (originalApiKey) {
    process.env.ABLY_API_KEY = originalApiKey;
  } else {
    delete process.env.ABLY_API_KEY;
  }
});

describe("konfigurasi ably chat", () => {
  it("menolak konfigurasi tanpa atau dengan API key tidak valid", async () => {
    delete process.env.ABLY_API_KEY;
    await expect(createChatAblyTokenRequest(userId)).rejects.toThrow("ABLY_API_KEY");

    process.env.ABLY_API_KEY = "kunci-tanpa-format";
    await expect(createChatAblyTokenRequest(userId)).rejects.toThrow("ABLY_API_KEY");
  });

  it("membuat token request yang ditandatangani untuk clientId user", async () => {
    const tokenRequest = chatAblyTokenRequestSchema.parse(await createChatAblyTokenRequest(userId));

    expect(tokenRequest.keyName).toBe("testapp.key12345");
    expect(tokenRequest.clientId).toBe(userId);
    expect(tokenRequest.ttl).toBe(60 * 60 * 1000);
    expect(tokenRequest.nonce.length).toBeGreaterThanOrEqual(16);
    expect(tokenRequest.mac.length).toBeGreaterThan(0);
    expect(JSON.parse(tokenRequest.capability ?? "{}")).toEqual({
      "chat:conversation:*": expect.arrayContaining(["subscribe", "presence"]),
    });
  });

  it("menamai channel percakapan dengan prefix yang konsisten", () => {
    expect(chatConversationChannelName(conversationId)).toBe(`chat:conversation:${conversationId}`);
    expect(CHAT_MESSAGE_EVENT_NAME).toBe("message.created");
  });

  it("memvalidasi payload event message.created pada channel", () => {
    const payload = {
      message: {
        id: conversationId,
        conversationId,
        senderId: userId,
        body: "Halo",
        createdAt: new Date("2024-01-01T00:00:00.000Z").toISOString(),
      },
    };

    expect(chatRealtimeChannelMessageSchema.parse(payload).message.body).toBe("Halo");
    expect(chatRealtimeChannelMessageSchema.safeParse({ other: true }).success).toBe(false);
  });
});
