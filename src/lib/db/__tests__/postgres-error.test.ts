import { describe, expect, it } from "vitest";

import { getPostgresErrorCode } from "../postgres-error";

describe("getPostgresErrorCode", () => {
  it("membaca kode PostgreSQL langsung", () => {
    expect(getPostgresErrorCode({ code: "23505" })).toBe("23505");
  });

  it("membaca kode PostgreSQL dari cause error Drizzle", () => {
    expect(
      getPostgresErrorCode({
        message: "Failed query",
        cause: { code: "23505" },
      }),
    ).toBe("23505");
  });

  it("mengembalikan null untuk error tanpa kode PostgreSQL", () => {
    expect(getPostgresErrorCode(new Error("Gagal menyimpan data"))).toBeNull();
    expect(getPostgresErrorCode(null)).toBeNull();
  });
});
