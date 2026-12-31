import Database from "better-sqlite3";
import { copyFile, mkdir, stat, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";

import type { DatabaseResources } from "./client.js";
import { LATEST_SCHEMA_VERSION, SCHEMA_VERSION_METADATA_KEY } from "./schema-version.js";

export interface BackupMetadata {
  createdAt: string;
  file: string;
  schemaVersion: number;
}

function timestampForFile(date: Date) {
  return date.toISOString().replaceAll(":", "-").replaceAll(".", "-");
}

function verifyDatabaseFile(path: string) {
  const database = new Database(path, { fileMustExist: true, readonly: true });
  try {
    const integrity = database.pragma("integrity_check", { simple: true });
    if (integrity !== "ok")
      throw new Error(`SQLite bütünlük kontrolü başarısız: ${String(integrity)}`);
    const row = database
      .prepare("SELECT value FROM system_metadata WHERE key = ?")
      .get(SCHEMA_VERSION_METADATA_KEY) as { value: string } | undefined;
    const schemaVersion = Number(row?.value);
    if (!Number.isInteger(schemaVersion)) throw new Error("Yedekte şema sürümü bulunamadı.");
    return schemaVersion;
  } finally {
    database.close();
  }
}

export async function createDatabaseBackup(
  resources: DatabaseResources,
  destination?: string,
  clock = () => new Date(),
) {
  if (resources.path === ":memory:") throw new Error("Bellek içi veritabanı yedeklenemez.");
  const createdAt = clock();
  const outputPath = resolve(
    destination ??
      join(dirname(resources.path), "backups", `ohhike-${timestampForFile(createdAt)}.sqlite`),
  );
  if (outputPath === resources.path) throw new Error("Yedek hedefi çalışan veritabanı olamaz.");

  await mkdir(dirname(outputPath), { recursive: true });
  await resources.sqlite.backup(outputPath);
  const schemaVersion = verifyDatabaseFile(outputPath);
  const metadata: BackupMetadata = {
    createdAt: createdAt.toISOString(),
    file: basename(outputPath),
    schemaVersion,
  };
  await writeFile(`${outputPath}.metadata.json`, `${JSON.stringify(metadata, null, 2)}\n`, {
    flag: "wx",
  });
  return { metadata, path: outputPath };
}

export async function restoreDatabaseBackup(source: string, destination: string) {
  const sourcePath = resolve(source);
  const destinationPath = resolve(destination);
  if (sourcePath === destinationPath) throw new Error("Kaynak ve hedef aynı dosya olamaz.");
  await stat(sourcePath);
  const schemaVersion = verifyDatabaseFile(sourcePath);
  if (schemaVersion !== LATEST_SCHEMA_VERSION) {
    throw new Error(
      `Yedek şema sürümü ${schemaVersion}; bu sürüm yalnız ${LATEST_SCHEMA_VERSION} şemasını geri yükler.`,
    );
  }

  await mkdir(dirname(destinationPath), { recursive: true });
  try {
    await copyFile(sourcePath, destinationPath, 1);
    verifyDatabaseFile(destinationPath);
  } catch (error) {
    await unlink(destinationPath).catch(() => undefined);
    throw error;
  }

  return { path: destinationPath, schemaVersion };
}
