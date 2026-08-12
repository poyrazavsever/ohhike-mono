import { createServer, type Server } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createApiApp } from "../../app.js";
import { parseEnvironment, type AppConfig } from "../../config/env.js";
import { openDatabase, type DatabaseResources } from "../../db/client.js";
import { migrateDatabase } from "../../db/migrate.js";
import { createSilentLogger, type Logger } from "../../observability/logger.js";

export interface TestApi {
  baseUrl: string;
  close: () => Promise<void>;
  config: AppConfig;
  database: DatabaseResources;
  server: Server;
}

export async function startTestApi(options?: {
  clock?: () => Date;
  databasePath?: string;
  environment?: NodeJS.ProcessEnv;
  logger?: Logger;
  migrate?: boolean;
}): Promise<TestApi> {
  const temporaryDirectory = options?.databasePath
    ? undefined
    : await mkdtemp(join(tmpdir(), "ohhike-api-test-"));
  const databasePath = options?.databasePath ?? join(temporaryDirectory!, "test.sqlite");
  const config = parseEnvironment({
    BODY_LIMIT: "1kb",
    DATABASE_PATH: databasePath,
    LOG_LEVEL: "silent",
    NODE_ENV: "test",
    PORT: "3001",
    TRUST_PROXY: "false",
    WEB_ORIGIN: "http://127.0.0.1:5173",
    ...options?.environment,
  });
  const database = openDatabase(databasePath);
  if (options?.migrate !== false) migrateDatabase(database);

  const app = createApiApp({
    ...(options?.clock ? { clock: options.clock } : {}),
    config,
    database,
    logger: options?.logger ?? createSilentLogger(),
  });
  const server = createServer(app);

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test API portu alınamadı.");

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: async () => {
      if (server.listening) {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      }
      database.close();
      if (temporaryDirectory) await rm(temporaryDirectory, { force: true, recursive: true });
    },
    config,
    database,
    server,
  };
}
