import { parseEnvironment } from "../config/env.js";
import { loadEnvironmentFiles } from "../config/load-environment.js";
import { createDatabaseBackup } from "./backup.js";
import { openDatabase } from "./client.js";

loadEnvironmentFiles();
const config = parseEnvironment(process.env);
const database = openDatabase(config.databasePath);

try {
  const result = await createDatabaseBackup(database, process.argv[2]);
  console.info(JSON.stringify({ event: "database_backup_created", ...result }));
} finally {
  database.close();
}
