import { describe, expect, it } from "vitest";

import { serviceInsertSchema } from "../schema/schema";

const validService = {
  artistPageId: "10000000-0000-4000-8000-000000000001",
  title: "Jasa Batikustom",
  description: "Pembuatan batik tulis.",
};

describe("serviceInsertSchema", () => {
  it("menerima layanan tanpa rentang harga", () => {
    expect(serviceInsertSchema.safeParse(validService).success).toBe(true);
  });

  it("menerima harga minimum yang sama dengan harga maksimum", () => {
    expect(
      serviceInsertSchema.safeParse({
        ...validService,
        priceMin: 500000,
        priceMax: 500000,
      }).success,
    ).toBe(true);
  });

  it("menolak harga minimum yang lebih besar dari harga maksimum", () => {
    const result = serviceInsertSchema.safeParse({
      ...validService,
      priceMin: 800000,
      priceMax: 500000,
    });

    expect(result.success).toBe(false);
  });
});
