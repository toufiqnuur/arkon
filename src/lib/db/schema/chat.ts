import { index, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { user } from "@/lib/auth/auth-schema";

import { artistPages } from "./artists";

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    artistPageId: uuid("artist_page_id")
      .notNull()
      .references(() => artistPages.id, { onDelete: "cascade" }),
    userLastReadAt: timestamp("user_last_read_at", { withTimezone: true }).notNull().defaultNow(),
    artistLastReadAt: timestamp("artist_last_read_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("conversations_user_page_uidx").on(table.userId, table.artistPageId),
    index("conversations_page_last_idx").on(table.artistPageId, table.lastMessageAt),
    index("conversations_user_last_idx").on(table.userId, table.lastMessageAt),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("messages_conv_created_idx").on(table.conversationId, table.createdAt)],
);
