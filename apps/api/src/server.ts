import { createServer } from "node:http";

import { createApiApp } from "./app.js";
import { parseEnvironment } from "./config/env.js";
import { loadEnvironmentFiles } from "./config/load-environment.js";
import { openDatabase } from "./db/client.js";
import { createConsoleLogger } from "./observability/logger.js";
import { createShutdownHandler } from "./server-lifecycle.js";

loadEnvironmentFiles();
const config = parseEnvironment(process.env);
const logger = createConsoleLogger(config.logLevel);
const database = openDatabase(config.databasePath);
const app = createApiApp({ config, database, logger });
const server = createServer(app);
const shutdown = createShutdownHandler({ database, logger, server });

server.listen(config.port, config.host, () => {
  logger.info({
    event: "server_started",
    host: config.host,
    port: config.port,
  });
});

server.on("error", (error) => {
  logger.error({ errorMessage: error.message, event: "server_start_failed" });
  database.close();
  process.exitCode = 1;
});

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
