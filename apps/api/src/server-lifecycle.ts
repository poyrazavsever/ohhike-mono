import type { Server } from "node:http";

import type { DatabaseResources } from "./db/client.js";
import type { Logger } from "./observability/logger.js";

export interface ShutdownOptions {
  database: DatabaseResources;
  logger: Logger;
  server: Server;
  timeoutMs?: number;
}

export function createShutdownHandler({
  database,
  logger,
  server,
  timeoutMs = 10_000,
}: ShutdownOptions) {
  let shuttingDown = false;

  return async (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ event: "server_shutdown_started", signal });

    const gracefulClose = new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
      server.closeIdleConnections();
    });
    const timeout = new Promise<never>((_resolve, reject) => {
      const timer = setTimeout(() => {
        server.closeAllConnections();
        reject(new Error("Graceful shutdown zaman aşımına uğradı."));
      }, timeoutMs);
      timer.unref();
    });

    try {
      await Promise.race([gracefulClose, timeout]);
      database.close();
      logger.info({ event: "server_shutdown_completed", signal });
    } catch (error) {
      database.close();
      process.exitCode = 1;
      logger.error({
        errorMessage: error instanceof Error ? error.message : "Unknown shutdown error",
        event: "server_shutdown_failed",
        signal,
      });
    }
  };
}
