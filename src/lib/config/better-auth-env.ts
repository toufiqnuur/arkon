import { z } from "zod";

const splitCommaSeparatedList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const betterAuthTrustedOriginsSchema = z
  .string()
  .min(1)
  .default("http://localhost:3000")
  .transform(splitCommaSeparatedList);
export const betterAuthOAuthProxyProductionUrlSchema = z.url().optional();
export const betterAuthOAuthProxySecretSchema = z.string().min(32).optional();
