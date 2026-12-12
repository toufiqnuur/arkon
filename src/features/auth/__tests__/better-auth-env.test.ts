import { describe, expect, it } from "vitest";

import {
  betterAuthOAuthProxyProductionUrlSchema,
  betterAuthOAuthProxySecretSchema,
  betterAuthTrustedOriginsSchema,
} from "@/lib/config/better-auth-env";

describe("Better Auth environment configuration", () => {
  it("hanya menggunakan localhost sebagai default", () => {
    expect(betterAuthTrustedOriginsSchema.parse(undefined)).toEqual(["http://localhost:3000"]);
  });

  it("memisahkan dan merapikan daftar origin", () => {
    expect(
      betterAuthTrustedOriginsSchema.parse(
        "https://preview.example.com, https://production.example.com",
      ),
    ).toEqual(["https://preview.example.com", "https://production.example.com"]);
  });

  it("memvalidasi konfigurasi OAuth Proxy", () => {
    expect(betterAuthOAuthProxyProductionUrlSchema.parse(undefined)).toBeUndefined();
    expect(betterAuthOAuthProxyProductionUrlSchema.parse("https://example.com")).toBe(
      "https://example.com",
    );
    expect(betterAuthOAuthProxySecretSchema.parse(undefined)).toBeUndefined();
    expect(() => betterAuthOAuthProxySecretSchema.parse("too-short")).toThrow();
  });
});
