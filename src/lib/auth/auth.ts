import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { oAuthProxy } from "better-auth/plugins";
import { env } from "@/lib/config/env";
import { db } from "@/lib/db/client";

export const auth = betterAuth({
  appName: "Arkon",
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: env.BETTER_AUTH_TRUSTED_ORIGINS,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: {
    enabled: process.env.NODE_ENV !== "production",
    minPasswordLength: 8,
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      disableImplicitSignUp: true,
    },
  },
  plugins: env.OAUTH_PROXY_PRODUCTION_URL
    ? [
        oAuthProxy({
          productionURL: env.OAUTH_PROXY_PRODUCTION_URL,
          secret: env.OAUTH_PROXY_SECRET,
        }),
      ]
    : [],
  advanced: {
    database: {
      generateId: "uuid",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["user", "artist"],
        required: false,
        input: false,
      },
    },
  },
});
