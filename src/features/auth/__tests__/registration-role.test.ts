import { describe, expect, it } from "vitest";

import { registrationRoleSchema } from "../schema";

describe("registrationRoleSchema", () => {
  it("menerima role seniman atau pengguna", () => {
    expect(registrationRoleSchema.safeParse("artist").success).toBe(true);
    expect(registrationRoleSchema.safeParse("user").success).toBe(true);
  });

  it("menolak role yang tidak valid", () => {
    expect(registrationRoleSchema.safeParse("admin").success).toBe(false);
    expect(registrationRoleSchema.safeParse(undefined).success).toBe(false);
  });
});
