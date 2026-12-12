import { describe, expect, it } from "vitest";

import {
  chatConversationSchema,
  chatErrorResponseSchema,
  chatRealtimeClientEventSchema,
  sendChatMessageRequestSchema,
} from "@/features/chat/schema";

const conversationId = "30000000-0000-4000-8000-000000000001";
const artistId = "10000000-0000-4000-8000-000000000002";
const participantId = "a0aa8887-c57f-41f1-8c3e-0b3d6d26cca4";

describe("schema chat", () => {
  it("memotong pesan dan menolak pesan kosong", () => {
    expect(sendChatMessageRequestSchema.parse({ body: "  Halo  " })).toEqual({
      body: "Halo",
    });
    expect(sendChatMessageRequestSchema.safeParse({ body: "   " }).success).toBe(false);
  });

  it("memvalidasi kontrak percakapan tanpa field mentah database", () => {
    const result = chatConversationSchema.safeParse({
      id: conversationId,
      participant: {
        id: participantId,
        name: "Budi Santoso",
        imageUrl: null,
      },
      artist: {
        id: artistId,
        slug: "siti-wulandari",
        displayName: "Siti Wulandari",
        categoryName: "Batik & Tekstil",
        city: "Kota Yogyakarta",
        region: "Daerah Istimewa Yogyakarta",
      },
      lastMessage: null,
      unreadCount: 0,
      lastMessageAt: "2026-12-12T02:24:02.710Z",
      createdAt: "2026-12-12T02:24:02.710Z",
    });

    expect(result.success).toBe(true);
  });

  it("menyimpan detail error validasi sebagai daftar pesan per field", () => {
    const result = chatErrorResponseSchema.safeParse({
      ok: false,
      error: {
        code: "INVALID_INPUT",
        message: "Pesan tidak valid.",
        fields: { body: ["Pesan tidak boleh kosong"] },
      },
    });

    expect(result.success).toBe(true);
    expect(
      chatErrorResponseSchema.safeParse({
        ok: false,
        error: { code: "INVALID_INPUT", message: "Pesan tidak valid.", fields: { body: "kosong" } },
      }).success,
    ).toBe(false);
  });

  it("hanya menerima event realtime yang dikenal", () => {
    expect(
      chatRealtimeClientEventSchema.safeParse({
        type: "conversation.subscribe",
        conversationId,
      }).success,
    ).toBe(true);
    expect(chatRealtimeClientEventSchema.safeParse({ type: "unknown" }).success).toBe(false);
  });
});
