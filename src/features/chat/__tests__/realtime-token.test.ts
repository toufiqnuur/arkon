import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  createRealtimeToken,
  signChatPublishPayload,
  verifyChatPublishSignature,
  verifyRealtimeToken,
} from "@/features/chat/lib/realtime-token";

const originalSecret = process.env.BETTER_AUTH_SECRET;
const userId = "a0aa8887-c57f-41f1-8c3e-0b3d6d26cca4";

beforeEach(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-minimum-32-characters-long";
});

afterEach(() => {
  if (originalSecret) {
    process.env.BETTER_AUTH_SECRET = originalSecret;
  } else {
    delete process.env.BETTER_AUTH_SECRET;
  }
});

describe("token realtime chat", () => {
  it("membuat token yang dapat diverifikasi untuk user yang benar", () => {
    const now = 1_700_000_000_000;
    const { token, expiresAt } = createRealtimeToken(userId, now);
    const payload = verifyRealtimeToken(token, now);

    expect(payload?.sub).toBe(userId);
    expect(payload?.exp).toBe(expiresAt.getTime());
  });

  it("menolak token kedaluwarsa dan token yang diubah", () => {
    const now = 1_700_000_000_000;
    const { token } = createRealtimeToken(userId, now);

    expect(verifyRealtimeToken(token, now + 3 * 60 * 1000)).toBeNull();
    expect(verifyRealtimeToken(`${token}x`, now)).toBeNull();
  });

  it("memverifikasi tanda tangan event publish lokal", () => {
    const payload = JSON.stringify({ conversationId: "conversation-id" });
    const signature = signChatPublishPayload(payload);

    expect(verifyChatPublishSignature(payload, signature)).toBe(true);
    expect(verifyChatPublishSignature(`${payload}x`, signature)).toBe(false);
    expect(verifyChatPublishSignature(payload, null)).toBe(false);
  });
});
