import {
  completePlanItemRequestSchema,
  createPlanItemRequestSchema,
  planItemIdParamsSchema,
  planItemResponseSchema,
  updatePlanItemRequestSchema,
  weekParamsSchema,
  weekResponseSchema,
  movePlanItemRequestSchema,
} from "@ohhike/contracts";
import { Router } from "express";

import type { OhhikeAuth } from "../auth/auth.js";
import { createRequireAuth, getAuthContext } from "../auth/context.js";
import type { DatabaseResources } from "../db/client.js";
import { createPlanningRepository } from "./repository.js";
import { createPlanningService } from "./service.js";

export function createPlanningRouter(options: { auth: OhhikeAuth; database: DatabaseResources }) {
  const router = Router();
  const requireAuth = createRequireAuth(options.auth);
  const planningService = createPlanningService(createPlanningRepository(options.database));
  router.get("/weeks/:weekStart", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { weekStart } = weekParamsSchema.parse(request.params);

    response.json(
      weekResponseSchema.parse({ data: await planningService.getWeek(user.id, weekStart) }),
    );
  });

  router.post("/plan-items", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const input = createPlanItemRequestSchema.parse(request.body);
    const item = await planningService.create(user.id, input);

    response.status(201).json(planItemResponseSchema.parse({ data: item }));
  });

  router.patch("/plan-items/:planItemId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { planItemId } = planItemIdParamsSchema.parse(request.params);
    const input = updatePlanItemRequestSchema.parse(request.body);
    const item = await planningService.update(user.id, planItemId, input);

    response.json(planItemResponseSchema.parse({ data: item }));
  });

  router.patch("/plan-items/:planItemId/complete", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { planItemId } = planItemIdParamsSchema.parse(request.params);
    const input = completePlanItemRequestSchema.parse(request.body);
    const item = await planningService.complete(user.id, planItemId, input);

    response.json(planItemResponseSchema.parse({ data: item }));
  });

  router.patch("/plan-items/:planItemId/move", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { planItemId } = planItemIdParamsSchema.parse(request.params);
    const input = movePlanItemRequestSchema.parse(request.body);
    const item = await planningService.move(user.id, planItemId, input);

    response.json(planItemResponseSchema.parse({ data: item }));
  });

  router.delete("/plan-items/:planItemId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { planItemId } = planItemIdParamsSchema.parse(request.params);
    await planningService.delete(user.id, planItemId);

    response.status(204).send();
  });

  return router;
}
