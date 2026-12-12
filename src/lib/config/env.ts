import { config } from "dotenv";
import { z } from "zod";

import {
  betterAuthOAuthProxyProductionUrlSchema,
  betterAuthOAuthProxySecretSchema,
  betterAuthTrustedOriginsSchema,
} from "@/lib/config/better-auth-env";

config({ path: ".env.local", quiet: true });

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET minimal 32 karakter"),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
  BETTER_AUTH_TRUSTED_ORIGINS: betterAuthTrustedOriginsSchema,
  OAUTH_PROXY_PRODUCTION_URL: betterAuthOAuthProxyProductionUrlSchema,
  OAUTH_PROXY_SECRET: betterAuthOAuthProxySecretSchema,
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID wajib diisi"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET wajib diisi"),
  AWS_ENDPOINT_URL_S3: z.url("AWS_ENDPOINT_URL_S3 harus berupa URL"),
  AWS_REGION: z.string().min(1, "AWS_REGION wajib diisi"),
  AWS_ACCESS_KEY_ID: z.string().min(1, "AWS_ACCESS_KEY_ID wajib diisi"),
  AWS_SECRET_ACCESS_KEY: z.string().min(1, "AWS_SECRET_ACCESS_KEY wajib diisi"),
  AWS_BUCKET_NAME: z.string().min(1, "AWS_BUCKET_NAME wajib diisi"),
});

const parsedEnv = serverEnvSchema
  .superRefine((values, context) => {
    if (values.OAUTH_PROXY_PRODUCTION_URL && !values.OAUTH_PROXY_SECRET) {
      context.addIssue({
        code: "custom",
        path: ["OAUTH_PROXY_SECRET"],
        message: "OAUTH_PROXY_SECRET wajib diisi ketika OAuth Proxy aktif",
      });
    }
  })
  .safeParse(process.env);

if (!parsedEnv.success) {
  const details = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Konfigurasi environment tidak valid:\n${details}`);
}

export const env = parsedEnv.data;
