import cors from "cors";
import express from "express";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";

import { createActivityRouter } from "./activity/router.js";
import { createAuth } from "./auth/auth.js";
import { createBootstrapSignUpGuard } from "./auth/bootstrap.js";
import { createIdentityRouter } from "./auth/router.js";
import type { AppConfig } from "./config/env.js";
import type { DatabaseResources } from "./db/client.js";
import { CorsOriginError } from "./http/errors.js";
import { createErrorHandler, notFoundMiddleware } from "./http/error-handler.js";
import { requestContextMiddleware } from "./http/request-context.js";
import { createRateLimitMiddleware } from "./http/rate-limit.js";
import { createNutritionRouter } from "./nutrition/router.js";
import { createConsoleLogger, type Logger } from "./observability/logger.js";
import { createPlanningRouter } from "./planning/router.js";
import { createSystemRouter } from "./system/router.js";
import { createTodayRouter } from "./today/router.js";

export interface CreateApiAppOptions {
  clock?: () => Date;
  config: AppConfig;
  database: DatabaseResources;
  logger?: Logger;
}

export function createApiApp(options: CreateApiAppOptions) {
  const logger = options.logger ?? createConsoleLogger(options.config.logLevel);
  const app = express();
  const auth = createAuth(options.database, options.config);

  app.disable("x-powered-by");
  app.set("trust proxy", options.config.trustProxy);
  app.use(requestContextMiddleware(logger));
  app.use(helmet());
  app.use(
    cors({
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      origin: (origin, callback) => {
        if (!origin || origin === options.config.webOrigin) callback(null, true);
        else callback(new CorsOriginError());
      },
    }),
  );
  app.post("/api/auth/sign-up/email", createBootstrapSignUpGuard(options.database, options.config));
  app.all("/api/auth/*splat", toNodeHandler(auth));
  app.use(express.json({ limit: options.config.bodyLimit, strict: true }));
  app.use(
    "/api/v1",
    createRateLimitMiddleware({
      enabled: options.config.rateLimitEnabled,
      max: options.config.rateLimitMax,
      windowMs: options.config.rateLimitWindowMs,
    }),
  );

  app.use(
    "/api/v1",
    createIdentityRouter({
      auth,
      config: options.config,
      database: options.database,
    }),
  );

  app.use(
    "/api/v1",
    createTodayRouter({
      auth,
      config: options.config,
      database: options.database,
    }),
  );

  app.use(
    "/api/v1",
    createPlanningRouter({
      auth,
      database: options.database,
    }),
  );

  app.use("/api/v1", createNutritionRouter({ auth, database: options.database }));

  app.use("/api/v1", createActivityRouter({ auth, database: options.database }));

  app.use(
    "/api/v1/system",
    createSystemRouter({
      ...(options.clock ? { clock: options.clock } : {}),
      database: options.database,
    }),
  );

  app.use(notFoundMiddleware);
  app.use(createErrorHandler(logger, options.config.nodeEnv !== "production"));

  return app;
}
