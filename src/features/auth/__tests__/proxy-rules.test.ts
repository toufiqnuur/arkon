import { describe, expect, it } from "vitest";

import { getAuthRouteRedirect } from "../proxy-rules";

describe("getAuthRouteRedirect", () => {
  it("mengarahkan anonim ke login dari area yang membutuhkan sesi", () => {
    expect(getAuthRouteRedirect("/dashboard", "anonymous")).toBe("/login");
    expect(getAuthRouteRedirect("/dashboard/services", "anonymous")).toBe("/login");
    expect(getAuthRouteRedirect("/accounts", "anonymous")).toBe("/login");
    expect(getAuthRouteRedirect("/accounts/reviews", "anonymous")).toBe("/login");
    expect(getAuthRouteRedirect("/onboarding", "anonymous")).toBe("/login");
  });

  it("mengarahkan akun tanpa role ke onboarding", () => {
    expect(getAuthRouteRedirect("/dashboard", "unassigned")).toBe("/onboarding");
    expect(getAuthRouteRedirect("/accounts", "unassigned")).toBe("/onboarding");
    expect(getAuthRouteRedirect("/login", "unassigned")).toBe("/onboarding");
    expect(getAuthRouteRedirect("/register", "unassigned")).toBe("/onboarding");
  });

  it("membolehkan akun tanpa role membuka onboarding", () => {
    expect(getAuthRouteRedirect("/onboarding", "unassigned")).toBeNull();
  });

  it("membolehkan anonim membuka login dan register", () => {
    expect(getAuthRouteRedirect("/login", "anonymous")).toBeNull();
    expect(getAuthRouteRedirect("/register", "anonymous")).toBeNull();
  });

  it("mengarahkan pengguna biasa keluar dari dashboard", () => {
    expect(getAuthRouteRedirect("/dashboard", "user")).toBe("/explore");
  });

  it("membolehkan seniman membuka dashboard", () => {
    expect(getAuthRouteRedirect("/dashboard", "artist")).toBeNull();
    expect(getAuthRouteRedirect("/dashboard/services", "artist")).toBeNull();
  });

  it("membolehkan pengguna biasa membuka area akun", () => {
    expect(getAuthRouteRedirect("/accounts", "user")).toBeNull();
    expect(getAuthRouteRedirect("/accounts/reviews", "user")).toBeNull();
  });

  it("mengarahkan seniman keluar dari area akun pengguna biasa", () => {
    expect(getAuthRouteRedirect("/accounts", "artist")).toBe("/dashboard/stages");
    expect(getAuthRouteRedirect("/accounts/reviews", "artist")).toBe("/dashboard/stages");
  });

  it("mengarahkan akun yang sudah memilih role dari auth route", () => {
    expect(getAuthRouteRedirect("/login", "artist")).toBe("/dashboard/stages");
    expect(getAuthRouteRedirect("/register", "user")).toBe("/explore");
    expect(getAuthRouteRedirect("/onboarding", "artist")).toBe("/dashboard/stages");
  });
});
