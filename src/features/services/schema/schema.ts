import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";
import { serviceImages, services } from "@/lib/db/schema/services";

const serviceInsertBaseSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const serviceInsertSchema = serviceInsertBaseSchema.superRefine((service, context) => {
  if (
    service.priceMin !== null &&
    service.priceMin !== undefined &&
    service.priceMax !== null &&
    service.priceMax !== undefined &&
    service.priceMin > service.priceMax
  ) {
    context.addIssue({
      code: "custom",
      message: "Harga minimum tidak boleh lebih besar dari harga maksimum",
      path: ["priceMax"],
    });
  }
});

export const serviceResponseSchema = createSelectSchema(services).superRefine(
  (service, context) => {
    if (
      service.priceMin !== null &&
      service.priceMax !== null &&
      service.priceMin > service.priceMax
    ) {
      context.addIssue({
        code: "custom",
        message: "Harga minimum tidak boleh lebih besar dari harga maksimum",
        path: ["priceMax"],
      });
    }
  },
);

export const serviceImageInsertSchema = createInsertSchema(serviceImages).omit({
  id: true,
});

export const serviceImageResponseSchema = createSelectSchema(serviceImages);

export type ServiceInsert = z.output<typeof serviceInsertSchema>;
export type ServiceResponse = z.output<typeof serviceResponseSchema>;
