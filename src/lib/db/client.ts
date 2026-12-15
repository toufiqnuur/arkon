import "server-only";

import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleServerless } from "drizzle-orm/neon-serverless";
import ws from "ws";

import { env } from "@/lib/config/env";

import * as schema from "./schema";

neonConfig.webSocketConstructor = ws;

const databaseUrl = new URL(env.DATABASE_URL);

if (databaseUrl.hostname === "db.localtest.me") {
  neonConfig.fetchEndpoint = (host) => `http://${host}:4444/sql`;
  neonConfig.useSecureWebSocket = false;
  neonConfig.wsProxy = (host) => `${host}:4444/v1`;
}

const globalForDatabase = globalThis as typeof globalThis & {
  arkonDatabasePool?: Pool;
};

const pool =
  globalForDatabase.arkonDatabasePool ??
  new Pool({
    connectionString: env.DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.arkonDatabasePool = pool;
}

export const db = drizzleHttp({
  client: neon(env.DATABASE_URL),
  schema,
});

export function getPoolDb() {
  return drizzleServerless({ client: pool, schema });
}
