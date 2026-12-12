/**
 * Membandingkan skema Drizzle dengan struktur tabel yang benar-benar ada di
 * database. Menangkap kelas kegagalan "migrasi dibuat tapi tidak dijalankan".
 *
 * Jalankan: `bun run check:db` (butuh DATABASE_URL yang sudah dimigrasi).
 */
import { sql } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";

import { db } from "@/lib/db/client";
import * as schema from "@/lib/db/schema";

export interface DbSchemaDrift {
  table: string;
  missingInDatabase: string[];
  extraInDatabase: string[];
}

type DrizzleTable = Parameters<typeof getTableConfig>[0];

function isTableValue(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { getSQL?: unknown }).getSQL === "function"
  );
}

export async function getDbSchemaDrift(): Promise<DbSchemaDrift[]> {
  const tables = Object.values(schema).filter(isTableValue) as unknown as DrizzleTable[];

  const drift: DbSchemaDrift[] = [];

  for (const table of tables) {
    const config = getTableConfig(table);
    const tableName = config.name;
    const expected = Object.values(config.columns)
      .map((column) => column.name)
      .sort();

    const result = await db.execute<{ column_name: string }>(
      sql`select column_name from information_schema.columns where table_schema = 'public' and table_name = ${tableName}`,
    );

    const actual = result.rows.map((row) => row.column_name).sort();

    const missingInDatabase = expected.filter((column) => !actual.includes(column));
    const extraInDatabase = actual.filter((column) => !expected.includes(column));

    if (missingInDatabase.length > 0 || extraInDatabase.length > 0) {
      drift.push({ table: tableName, missingInDatabase, extraInDatabase });
    }
  }

  return drift;
}

if (process.argv[1]?.endsWith("check-db-schema.ts")) {
  const drift = await getDbSchemaDrift();

  if (drift.length === 0) {
    console.log("✓ Skema database sama dengan skema Drizzle.");
  } else {
    for (const item of drift) {
      if (item.missingInDatabase.length > 0) {
        console.error(
          `✗ Tabel ${item.table}: kolom belum ada di database → ${item.missingInDatabase.join(", ")}. Jalankan \`bun db:migrate\`.`,
        );
      }
      if (item.extraInDatabase.length > 0) {
        console.error(
          `✗ Tabel ${item.table}: kolom ada di database tapi tidak di skema → ${item.extraInDatabase.join(", ")}.`,
        );
      }
    }
    process.exitCode = 1;
  }
}
