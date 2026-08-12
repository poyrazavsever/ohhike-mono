import { parseEnvironment } from "../config/env.js";
import { loadEnvironmentFiles } from "../config/load-environment.js";
import { openDatabase } from "./client.js";
import { migrateDatabase } from "./migrate.js";

loadEnvironmentFiles();
const config = parseEnvironment(process.env);
const database = openDatabase(config.databasePath);

try {
  migrateDatabase(database);
  console.info(JSON.stringify({ event: "database_migrated", path: database.path }));
} finally {
  database.close();
}
