import { createServer } from "node:http";
import { afterEach, describe, expect, it } from "vitest";

import { createApiApp } from "./app.js";
import { parseEnvironment } from "./config/env.js";
import { openDatabase, type DatabaseResources } from "./db/client.js";
import { migrateDatabase } from "./db/migrate.js";
import { createSilentLogger } from "./observability/logger.js";
import { createShutdownHandler } from "./server-lifecycle.js";

let database: DatabaseResources | undefined;

afterEach(() => database?.close());

describe("graceful shutdown", () => {
  it("stops accepting requests and closes SQLite", async () => {
    const config = parseEnvironment({
      DATABASE_PATH: ":memory:",
      LOG_LEVEL: "silent",
      NODE_ENV: "test",
      WEB_ORIGIN: "http://127.0.0.1:5173",
    });
    database = openDatabase(config.databasePath);
    migrateDatabase(database);
    const logger = createSilentLogger();
    const server = createServer(createApiApp({ config, database, logger }));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    await createShutdownHandler({ database, logger, server, timeoutMs: 1000 })("SIGTERM");

    expect(server.listening).toBe(false);
    expect(database.sqlite.open).toBe(false);
  });
});
