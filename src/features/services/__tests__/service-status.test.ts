import { describe, expect, it } from "vitest";

import { serviceStatusSchema } from "../service-status";

describe("serviceStatusSchema", () => {
  it("menerima status draft dan active", () => {
    expect(serviceStatusSchema.safeParse("draft").success).toBe(true);
    expect(serviceStatusSchema.safeParse("active").success).toBe(true);
  });

  it("menolak status di luar enum", () => {
    expect(serviceStatusSchema.safeParse("archived").success).toBe(false);
  });
});
