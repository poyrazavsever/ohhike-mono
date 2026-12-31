import { todayQuerySchema, todayViewResponseSchema } from "@ohhike/contracts";
import { Router } from "express";

import { createActivityRepository } from "../activity/repository.js";
import { createActivityService } from "../activity/service.js";
import type { OhhikeAuth } from "../auth/auth.js";
import { createRequireAuth, getAuthContext } from "../auth/context.js";
import { ensureUserPreferences } from "../auth/preferences.js";
import type { AppConfig } from "../config/env.js";
import type { DatabaseResources } from "../db/client.js";
import { createNutritionRepository } from "../nutrition/repository.js";
import { createNutritionService } from "../nutrition/service.js";
import { createPlanningRepository } from "../planning/repository.js";
import { createPlanningService } from "../planning/service.js";

export function createTodayRouter(options: {
  auth: OhhikeAuth;
  config: AppConfig;
  database: DatabaseResources;
}) {
  const router = Router();
  const requireAuth = createRequireAuth(options.auth);
  const activityService = createActivityService(createActivityRepository(options.database));
  const nutritionService = createNutritionService(createNutritionRepository(options.database));
  const planningService = createPlanningService(createPlanningRepository(options.database));

  router.get("/today", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const query = todayQuerySchema.parse(request.query);
    const preferences = await ensureUserPreferences(
      options.database,
      user.id,
      options.config.defaultTimezone,
    );
    const [activityToday, planItems, nutritionDay] = await Promise.all([
      activityService.today(user.id, query.date, preferences.timezone),
      planningService.listForDate(user.id, query.date),
      nutritionService.listDay(user.id, query.date),
    ]);

    response.json(
      todayViewResponseSchema.parse({
        data: {
          ...activityToday,
          nutritionEntries: nutritionDay.items,
          nutritionSummary: nutritionDay.summary,
          planItems,
        },
      }),
    );
  });

  return router;
}
