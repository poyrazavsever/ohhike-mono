import {
  OHHIKE_API_VERSION,
  OHHIKE_MIN_CLIENT_VERSION,
  systemCompatibilityQuerySchema,
  systemCompatibilityResponseSchema,
  systemHealthResponseSchema,
  systemReadinessResponseSchema,
} from "@ohhike/contracts";
import { Router } from "express";

import { getDatabaseReadiness, type DatabaseResources } from "../db/client.js";
import { isVersionAtLeast } from "./semver.js";

export interface SystemRouterOptions {
  clock?: () => Date;
  database: DatabaseResources;
}

export function createSystemRouter({ clock = () => new Date(), database }: SystemRouterOptions) {
  const router = Router();

  router.get("/health", (_request, response) => {
    response.json(
      systemHealthResponseSchema.parse({
        data: {
          apiVersion: OHHIKE_API_VERSION,
          requestId: response.locals.requestId,
          service: "ohhike-api",
          status: "ok",
          timestamp: clock().toISOString(),
        },
      }),
    );
  });

  router.get("/ready", (_request, response) => {
    const checks = getDatabaseReadiness(database);
    const ready = checks.database === "up" && checks.migrations === "applied";
    const payload = systemReadinessResponseSchema.parse({
      data: {
        checks,
        requestId: response.locals.requestId,
        status: ready ? "ready" : "not_ready",
        timestamp: clock().toISOString(),
      },
    });

    response.status(ready ? 200 : 503).json(payload);
  });

  router.get("/compatibility", (request, response) => {
    const query = systemCompatibilityQuerySchema.parse(request.query);
    const compatible = isVersionAtLeast(query.clientVersion, OHHIKE_MIN_CLIENT_VERSION);

    response.json(
      systemCompatibilityResponseSchema.parse({
        data: {
          apiVersion: OHHIKE_API_VERSION,
          client: query.client,
          clientVersion: query.clientVersion,
          minimumClientVersion: OHHIKE_MIN_CLIENT_VERSION,
          requestId: response.locals.requestId,
          status: compatible ? "compatible" : "unsupported",
          timestamp: clock().toISOString(),
        },
      }),
    );
  });

  return router;
}
