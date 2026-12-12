import { describe, expect, it } from "vitest";

import { getAuthRouteRedirect } from "../proxy-rules";

describe("getAuthRouteRedirect", () => {
  it("mengarahkan tamu ke halaman login saat membuka dashboard", () => {
    expect(getAuthRouteRedirect("/dashboard", null)).toBe("/auth/login");
    expect(getAuthRouteRedirect("/dashboard/layanan", null)).toBe("/auth/login");
  });

  it("mengarahkan user non-seniman keluar dari dashboard", () => {
    expect(getAuthRouteRedirect("/dashboard", "user")).toBe("/");
  });

  it("membolehkan artist membuka dashboard", () => {
    expect(getAuthRouteRedirect("/dashboard", "artist")).toBeNull();
    expect(getAuthRouteRedirect("/dashboard/layanan", "artist")).toBeNull();
  });

  it("mengarahkan tamu ke halaman login saat membuka area akun", () => {
    expect(getAuthRouteRedirect("/accounts", null)).toBe("/auth/login");
    expect(getAuthRouteRedirect("/accounts/ulasan", null)).toBe("/auth/login");
  });

  it("membolehkan pengguna biasa membuka area akun", () => {
    expect(getAuthRouteRedirect("/accounts", "user")).toBeNull();
    expect(getAuthRouteRedirect("/accounts/ulasan", "user")).toBeNull();
  });

  it("mengalihkan seniman keluar dari area akun pengguna biasa", () => {
    expect(getAuthRouteRedirect("/accounts", "artist")).toBe("/");
    expect(getAuthRouteRedirect("/accounts/ulasan", "artist")).toBe("/");
  });

  it("mengalihkan pengguna yang sudah login dari route auth", () => {
    expect(getAuthRouteRedirect("/auth/login", "artist")).toBe("/dashboard");
    expect(getAuthRouteRedirect("/auth/register", "user")).toBe("/");
  });

  it("membiarkan tamu membuka route auth", () => {
    expect(getAuthRouteRedirect("/auth/login", null)).toBeNull();
  });
});
