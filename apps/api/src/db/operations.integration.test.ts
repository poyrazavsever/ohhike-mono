import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { createDatabaseBackup, restoreDatabaseBackup } from "./backup.js";
import { openDatabase, type DatabaseResources } from "./client.js";
import { migrateDatabase } from "./migrate.js";

const directories: string[] = [];
const databases: DatabaseResources[] = [];

afterEach(async () => {
  while (databases.length) databases.pop()?.close();
  while (directories.length) await rm(directories.pop()!, { force: true, recursive: true });
});

async function workspace() {
  const directory = await mkdtemp(join(tmpdir(), "ohhike-db-operations-"));
  directories.push(directory);
  return directory;
}

function open(path: string) {
  const database = openDatabase(path);
  databases.push(database);
  return database;
}

describe("SQLite operations", () => {
  it("creates an integrity-checked backup and restores it only to a clean target", async () => {
    const directory = await workspace();
    const source = open(join(directory, "source.sqlite"));
    migrateDatabase(source);
    source.sqlite
      .prepare("INSERT INTO system_metadata (key, value) VALUES (?, ?)")
      .run("backup_probe", "retained");

    const backup = await createDatabaseBackup(
      source,
      join(directory, "backup.sqlite"),
      () => new Date("2026-08-12T10:00:00.000Z"),
    );
    expect(backup.metadata).toMatchObject({ schemaVersion: 5 });

    const restoredPath = join(directory, "restored.sqlite");
    await restoreDatabaseBackup(backup.path, restoredPath);
    const restored = open(restoredPath);
    expect(
      restored.sqlite
        .prepare("SELECT value FROM system_metadata WHERE key = ?")
        .pluck()
        .get("backup_probe"),
    ).toBe("retained");
    await expect(restoreDatabaseBackup(backup.path, restoredPath)).rejects.toThrow();
  });

  it("uses domain indexes and fails predictably when a second writer exceeds busy timeout", async () => {
    const directory = await workspace();
    const path = join(directory, "busy.sqlite");
    const first = open(path);
    migrateDatabase(first);
    const second = open(path);

    const queryPlans = [
      first.sqlite
        .prepare(
          "EXPLAIN QUERY PLAN SELECT * FROM activities WHERE user_id = ? AND started_at >= ?",
        )
        .all("user", 0),
      first.sqlite
        .prepare(
          "EXPLAIN QUERY PLAN SELECT * FROM nutrition_entries WHERE user_id = ? AND local_date = ?",
        )
        .all("user", "2026-08-12"),
      first.sqlite
        .prepare(
          "EXPLAIN QUERY PLAN SELECT * FROM weekly_plans WHERE user_id = ? AND week_start = ?",
        )
        .all("user", "2026-08-10"),
    ];
    expect(JSON.stringify(queryPlans)).toContain("activities_user_started_at_idx");
    expect(JSON.stringify(queryPlans)).toContain("nutrition_entries_user_local_date_idx");
    expect(JSON.stringify(queryPlans)).toContain("weekly_plans_user_week_start_uq");

    second.sqlite.pragma("busy_timeout = 25");
    first.sqlite.exec("BEGIN IMMEDIATE");
    try {
      expect(() =>
        second.sqlite
          .prepare("INSERT INTO system_metadata (key, value) VALUES (?, ?)")
          .run("busy_probe", "blocked"),
      ).toThrow(/database is locked/i);
    } finally {
      first.sqlite.exec("ROLLBACK");
    }
  });
});
