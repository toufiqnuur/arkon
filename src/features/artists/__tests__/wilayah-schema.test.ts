import { describe, expect, it } from "vitest";

import provinces from "../../../../public/data/wilayah/provinces.json";
import regencies from "../../../../public/data/wilayah/regencies/34.json";
import { wilayahDataSchema } from "../schema/wilayah-schema";

describe("wilayahDataSchema", () => {
  it("memvalidasi data provinsi statis", () => {
    const result = wilayahDataSchema.parse(provinces);

    expect(result.data).toHaveLength(38);
    expect(result.data).toContainEqual({ code: "34", name: "Daerah Istimewa Yogyakarta" });
  });

  it("memvalidasi data kabupaten/kota statis", () => {
    const result = wilayahDataSchema.parse(regencies);

    expect(result.data).toContainEqual({ code: "34.71", name: "Kota Yogyakarta" });
  });

  it("menolak item wilayah tanpa nama", () => {
    expect(
      wilayahDataSchema.safeParse({
        data: [{ code: "34", name: "" }],
        meta: {
          administrative_area_level: 1,
          updated_at: null,
          source: "https://wilayah.id/api/provinces.json",
        },
      }).success,
    ).toBe(false);
  });
});
