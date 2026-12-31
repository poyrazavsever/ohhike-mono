import { restoreDatabaseBackup } from "./backup.js";

const [source, destination] = process.argv.slice(2);
if (!source || !destination) {
  throw new Error("Kullanım: pnpm db:restore <backup.sqlite> <new-database.sqlite>");
}

const result = await restoreDatabaseBackup(source, destination);
console.info(JSON.stringify({ event: "database_backup_restored", ...result }));
