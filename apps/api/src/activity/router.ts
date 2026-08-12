import {
  activityIdParamsSchema,
  activityListResponseSchema,
  activityRangeQuerySchema,
  activityResponseSchema,
  createActivityRequestSchema,
  updateActivityRequestSchema,
} from "@ohhike/contracts";
import { Router } from "express";

import type { DatabaseResources } from "../db/client.js";
import type { OhhikeAuth } from "../auth/auth.js";
import { createRequireAuth, getAuthContext } from "../auth/context.js";
import { createActivityRepository } from "./repository.js";
import { createActivityService } from "./service.js";

export function createActivityRouter(options: { auth: OhhikeAuth; database: DatabaseResources }) {
  const router = Router();
  const requireAuth = createRequireAuth(options.auth);
  const service = createActivityService(createActivityRepository(options.database));

  router.get("/activities", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const query = activityRangeQuerySchema.parse(request.query);
    const items = await service.list(user.id, query.from, query.to);

    response.json(activityListResponseSchema.parse({ data: { items } }));
  });

  router.post("/activities", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const input = createActivityRequestSchema.parse(request.body);
    const activity = await service.create(user.id, input);

    response.status(201).json(activityResponseSchema.parse({ data: activity }));
  });

  router.get("/activities/:activityId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { activityId } = activityIdParamsSchema.parse(request.params);

    response.json(activityResponseSchema.parse({ data: await service.get(user.id, activityId) }));
  });

  router.patch("/activities/:activityId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { activityId } = activityIdParamsSchema.parse(request.params);
    const input = updateActivityRequestSchema.parse(request.body);
    const activity = await service.update(user.id, activityId, input);

    response.json(activityResponseSchema.parse({ data: activity }));
  });

  router.delete("/activities/:activityId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { activityId } = activityIdParamsSchema.parse(request.params);
    await service.delete(user.id, activityId);

    response.status(204).send();
  });

  return router;
}
