import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

import * as schema from "./schema.js";
import { LATEST_SCHEMA_VERSION, SCHEMA_VERSION_METADATA_KEY } from "./schema-version.js";

export interface DatabaseResources {
  close: () => void;
  db: BetterSQLite3Database<typeof schema>;
  path: string;
  sqlite: Database.Database;
}

export interface DatabaseReadiness {
  database: "up" | "down";
  expectedSchemaVersion: number;
  migrations: "applied" | "incompatible" | "pending" | "unknown";
  schemaVersion: number | null;
}

const requiredTables = [
  "account",
  "activities",
  "food_catalog",
  "food_catalog_fts",
  "nutrition_entries",
  "nutrition_meal_items",
  "nutrition_meals",
  "plan_items",
  "session",
  "system_metadata",
  "user",
  "user_preferences",
  "verification",
  "weekly_plans",
] as const;

export function resolveDatabasePath(databasePath: string, cwd = process.cwd()) {
  if (databasePath === ":memory:") return databasePath;
  return resolve(cwd, databasePath);
}

export function openDatabase(databasePath: string): DatabaseResources {
  const resolvedPath = resolveDatabasePath(databasePath);
  if (resolvedPath !== ":memory:") mkdirSync(dirname(resolvedPath), { recursive: true });

  const sqlite = new Database(resolvedPath);
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  if (resolvedPath !== ":memory:") sqlite.pragma("journal_mode = WAL");

  return {
    close: () => {
      if (sqlite.open) sqlite.close();
    },
    db: drizzle({ client: sqlite, schema }),
    path: resolvedPath,
    sqlite,
  };
}

export function getDatabaseReadiness(resources: DatabaseResources): DatabaseReadiness {
  try {
    resources.sqlite.prepare("SELECT 1").get();
    const availableTables = resources.sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all() as Array<{ name: string }>;
    const tableNames = new Set(availableTables.map(({ name }) => name));
    const requiredTablesExist = requiredTables.every((tableName) => tableNames.has(tableName));
    const versionRow = requiredTablesExist
      ? (resources.sqlite
          .prepare("SELECT value FROM system_metadata WHERE key = ?")
          .get(SCHEMA_VERSION_METADATA_KEY) as { value: string } | undefined)
      : undefined;
    const parsedVersion = versionRow ? Number(versionRow.value) : Number.NaN;
    const schemaVersion = Number.isInteger(parsedVersion) ? parsedVersion : null;
    const migrations =
      !requiredTablesExist || schemaVersion === null
        ? "pending"
        : schemaVersion === LATEST_SCHEMA_VERSION
          ? "applied"
          : schemaVersion > LATEST_SCHEMA_VERSION
            ? "incompatible"
            : "pending";

    return {
      database: "up",
      expectedSchemaVersion: LATEST_SCHEMA_VERSION,
      migrations,
      schemaVersion,
    };
  } catch {
    return {
      database: "down",
      expectedSchemaVersion: LATEST_SCHEMA_VERSION,
      migrations: "unknown",
      schemaVersion: null,
    };
  }
}
