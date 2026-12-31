import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { fileURLToPath } from "node:url";

import type { DatabaseResources } from "./client.js";
import { LATEST_SCHEMA_VERSION, SCHEMA_VERSION_METADATA_KEY } from "./schema-version.js";

export const defaultMigrationsFolder = fileURLToPath(new URL("../../drizzle", import.meta.url));

export function migrateDatabase(
  resources: DatabaseResources,
  migrationsFolder = defaultMigrationsFolder,
) {
  migrate(resources.db, { migrationsFolder });
  resources.sqlite
    .prepare(
      `INSERT INTO system_metadata (key, value, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
    )
    .run(SCHEMA_VERSION_METADATA_KEY, String(LATEST_SCHEMA_VERSION));
}
