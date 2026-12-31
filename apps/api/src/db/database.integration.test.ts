import { eq } from "drizzle-orm";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { getDatabaseReadiness, openDatabase, type DatabaseResources } from "./client.js";
import { migrateDatabase } from "./migrate.js";
import { systemMetadata } from "./schema.js";

const cleanups: Array<() => Promise<void>> = [];

afterEach(async () => {
  while (cleanups.length) await cleanups.pop()?.();
});

async function temporaryDatabase() {
  const directory = await mkdtemp(join(tmpdir(), "ohhike-database-test-"));
  const database = openDatabase(join(directory, "database.sqlite"));
  cleanups.push(async () => {
    database.close();
    await rm(directory, { force: true, recursive: true });
  });
  return database;
}

describe("SQLite foundation", () => {
  it("enables foreign keys, WAL and busy timeout on file databases", async () => {
    const database = await temporaryDatabase();

    expect(database.sqlite.pragma("foreign_keys", { simple: true })).toBe(1);
    expect(database.sqlite.pragma("journal_mode", { simple: true })).toBe("wal");
    expect(database.sqlite.pragma("busy_timeout", { simple: true })).toBe(5000);
  });

  it("runs the versioned migration idempotently and supports typed queries", async () => {
    const database: DatabaseResources = await temporaryDatabase();
    expect(getDatabaseReadiness(database)).toEqual({
      database: "up",
      expectedSchemaVersion: 5,
      migrations: "pending",
      schemaVersion: null,
    });

    migrateDatabase(database);
    migrateDatabase(database);
    expect(getDatabaseReadiness(database)).toEqual({
      database: "up",
      expectedSchemaVersion: 5,
      migrations: "applied",
      schemaVersion: 5,
    });

    const tables = database.sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all() as Array<{ name: string }>;
    expect(tables.map(({ name }) => name)).toEqual(
      expect.arrayContaining(["account", "session", "user", "user_preferences", "verification"]),
    );

    await database.db.insert(systemMetadata).values({ key: "schema", value: "0.1.0" });
    const [metadata] = await database.db
      .select()
      .from(systemMetadata)
      .where(eq(systemMetadata.key, "schema"));
    expect(metadata?.value).toBe("0.1.0");
  });
});
