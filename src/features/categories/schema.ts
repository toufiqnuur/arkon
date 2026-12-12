import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

import { categories } from "@/lib/db/schema/categories";

const categorySlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug harus berformat URL aman");

export const categoryInsertSchema = createInsertSchema(categories).extend({
  slug: categorySlugSchema,
});

export const categoryResponseSchema = createSelectSchema(categories).extend({
  slug: categorySlugSchema,
});

export type CategoryInsert = z.output<typeof categoryInsertSchema>;
export type CategoryResponse = z.output<typeof categoryResponseSchema>;
