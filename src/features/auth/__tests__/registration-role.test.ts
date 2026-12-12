import { describe, expect, it } from "vitest";

import { resolveRegistrationRole } from "@/lib/auth/registration-role";

describe("resolveRegistrationRole", () => {
  it("mempertahankan role seniman atau pengguna yang valid", () => {
    expect(resolveRegistrationRole("artist")).toBe("artist");
    expect(resolveRegistrationRole("user")).toBe("user");
  });

  it("menggunakan role pengguna untuk nilai yang tidak valid", () => {
    expect(resolveRegistrationRole("admin")).toBe("user");
    expect(resolveRegistrationRole(undefined)).toBe("user");
  });
});
