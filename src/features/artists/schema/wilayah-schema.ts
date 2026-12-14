import { z } from "zod";

export const wilayahItemSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
});

export const wilayahDataSchema = z
  .object({
    data: z.array(wilayahItemSchema),
    meta: z
      .object({
        administrative_area_level: z.number().int().positive(),
        updated_at: z.string().nullable().optional(),
        province_code: z.string().optional(),
        source: z.url(),
      })
      .catchall(z.unknown()),
  })
  .catchall(z.unknown());

export type WilayahItem = z.output<typeof wilayahItemSchema>;
export type WilayahData = z.output<typeof wilayahDataSchema>;
