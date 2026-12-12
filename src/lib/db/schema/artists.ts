import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { user } from "@/lib/auth/auth-schema";

import { categories } from "./categories";

export const linkTypeEnum = pgEnum("link_type", ["social", "contact", "custom"]);

export const artistPages = pgTable(
  "artist_pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 128 }).notNull(),
    displayName: varchar("display_name", { length: 128 }).notNull(),
    tagline: varchar("tagline", { length: 200 }),
    about: text("about"),
    logoKey: text("logo_key"),
    bannerKey: text("banner_key"),
    categoryId: uuid("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    city: varchar("city", { length: 128 }),
    region: varchar("region", { length: 128 }),
    isPublished: boolean("is_published").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("artist_pages_user_id_uidx").on(table.userId),
    uniqueIndex("artist_pages_slug_uidx").on(table.slug),
    index("artist_pages_category_idx").on(table.categoryId),
    index("artist_pages_published_idx").on(table.isPublished),
  ],
);

export const artistGallery = pgTable(
  "artist_gallery",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    artistPageId: uuid("artist_page_id")
      .notNull()
      .references(() => artistPages.id, { onDelete: "cascade" }),
    imageKey: text("image_key").notNull(),
    caption: varchar("caption", { length: 200 }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("artist_gallery_page_idx").on(table.artistPageId, table.sortOrder)],
);

export const artistLinks = pgTable(
  "artist_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    artistPageId: uuid("artist_page_id")
      .notNull()
      .references(() => artistPages.id, { onDelete: "cascade" }),
    type: linkTypeEnum("type").notNull(),
    label: varchar("label", { length: 64 }).notNull(),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("artist_links_page_idx").on(table.artistPageId, table.sortOrder)],
);
