import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { artistPages } from "./artists";

export const serviceStatusEnum = pgEnum("service_status", ["draft", "active"]);

export const services = pgTable(
  "services",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    artistPageId: uuid("artist_page_id")
      .notNull()
      .references(() => artistPages.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 128 }).notNull(),
    description: text("description").notNull(),
    priceMin: integer("price_min"),
    priceMax: integer("price_max"),
    priceNote: varchar("price_note", { length: 200 }),
    durationNote: varchar("duration_note", { length: 128 }),
    status: serviceStatusEnum("status").notNull().default("draft"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("services_page_idx").on(table.artistPageId, table.sortOrder),
    index("services_page_status_idx").on(table.artistPageId, table.status, table.archivedAt),
  ],
);

export const serviceImages = pgTable(
  "service_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    imageKey: text("image_key").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("service_images_service_idx").on(table.serviceId, table.sortOrder)],
);
