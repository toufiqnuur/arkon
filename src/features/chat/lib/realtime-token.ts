import { createHmac, timingSafeEqual } from "node:crypto";

import { type RealtimeTokenPayload, realtimeTokenPayloadSchema } from "@/features/chat/schema";

export type { RealtimeTokenPayload };

function getRealtimeSecret() {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET tidak valid untuk realtime chat.");
  }

  return secret;
}

function sign(value: string, purpose: string) {
  return createHmac("sha256", getRealtimeSecret())
    .update(`${purpose}:${value}`)
    .digest("base64url");
}

function signaturesMatch(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function createRealtimeToken(userId: string, now = Date.now()) {
  const expiresAt = now + 2 * 60 * 1000;
  const payload: RealtimeTokenPayload = {
    aud: "arkon-chat-local",
    sub: userId,
    exp: expiresAt,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(encodedPayload, "realtime-token");

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(expiresAt),
  };
}

export function verifyRealtimeToken(token: string, now = Date.now()): RealtimeTokenPayload | null {
  const [encodedPayload, signature, extra] = token.split(".");

  if (!encodedPayload || !signature || extra) {
    return null;
  }

  const expectedSignature = sign(encodedPayload, "realtime-token");

  if (!signaturesMatch(signature, expectedSignature)) {
    return null;
  }

  try {
    const payload = realtimeTokenPayloadSchema.parse(
      JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")),
    );

    if (payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function signChatPublishPayload(payload: string) {
  return sign(payload, "chat-publish");
}

export function verifyChatPublishSignature(payload: string, signature: string | null) {
  if (!signature) {
    return false;
  }

  return signaturesMatch(signature, signChatPublishPayload(payload));
}
