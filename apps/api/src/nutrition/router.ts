import {
  createNutritionMealRequestSchema,
  createNutritionEntryRequestSchema,
  foodCatalogQuerySchema,
  foodCatalogResponseSchema,
  nutritionDayQuerySchema,
  nutritionDayResponseSchema,
  nutritionEntryIdParamsSchema,
  nutritionEntryResponseSchema,
  nutritionMealIdParamsSchema,
  nutritionMealListResponseSchema,
  nutritionMealRangeQuerySchema,
  nutritionMealResponseSchema,
  updateNutritionEntryRequestSchema,
} from "@ohhike/contracts";
import { Router } from "express";

import type { OhhikeAuth } from "../auth/auth.js";
import { createRequireAuth, getAuthContext } from "../auth/context.js";
import type { DatabaseResources } from "../db/client.js";
import { createFoodCatalogRepository } from "./catalog.js";
import { createNutritionMealRepository } from "./meal-repository.js";
import { createNutritionMealService } from "./meal-service.js";
import { createNutritionRepository } from "./repository.js";
import { createNutritionService } from "./service.js";

export function createNutritionRouter(options: { auth: OhhikeAuth; database: DatabaseResources }) {
  const router = Router();
  const requireAuth = createRequireAuth(options.auth);
  const service = createNutritionService(createNutritionRepository(options.database));
  const catalog = createFoodCatalogRepository(options.database);
  const mealService = createNutritionMealService(
    createNutritionMealRepository(options.database),
    catalog,
  );

  router.get("/foods", requireAuth, (request, response) => {
    const { limit, query } = foodCatalogQuerySchema.parse(request.query);
    response.json(foodCatalogResponseSchema.parse({ data: catalog.search(query, limit) }));
  });

  router.get("/nutrition-meals", requireAuth, (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { from, to } = nutritionMealRangeQuerySchema.parse(request.query);
    response.json(
      nutritionMealListResponseSchema.parse({ data: mealService.listRange(user.id, from, to) }),
    );
  });

  router.post("/nutrition-meals", requireAuth, (request, response) => {
    const { user } = getAuthContext(response.locals);
    const input = createNutritionMealRequestSchema.parse(request.body);
    response
      .status(201)
      .json(nutritionMealResponseSchema.parse({ data: mealService.create(user.id, input) }));
  });

  router.delete("/nutrition-meals/:mealId", requireAuth, (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { mealId } = nutritionMealIdParamsSchema.parse(request.params);
    mealService.delete(user.id, mealId);
    response.status(204).send();
  });

  router.get("/nutrition-entries", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { date } = nutritionDayQuerySchema.parse(request.query);

    response.json(nutritionDayResponseSchema.parse({ data: await service.listDay(user.id, date) }));
  });

  router.post("/nutrition-entries", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const input = createNutritionEntryRequestSchema.parse(request.body);
    const entry = await service.create(user.id, input);

    response.status(201).json(nutritionEntryResponseSchema.parse({ data: entry }));
  });

  router.get("/nutrition-entries/:entryId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { entryId } = nutritionEntryIdParamsSchema.parse(request.params);

    response.json(
      nutritionEntryResponseSchema.parse({ data: await service.get(user.id, entryId) }),
    );
  });

  router.patch("/nutrition-entries/:entryId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { entryId } = nutritionEntryIdParamsSchema.parse(request.params);
    const input = updateNutritionEntryRequestSchema.parse(request.body);
    const entry = await service.update(user.id, entryId, input);

    response.json(nutritionEntryResponseSchema.parse({ data: entry }));
  });

  router.delete("/nutrition-entries/:entryId", requireAuth, async (request, response) => {
    const { user } = getAuthContext(response.locals);
    const { entryId } = nutritionEntryIdParamsSchema.parse(request.params);
    await service.delete(user.id, entryId);

    response.status(204).send();
  });

  return router;
}
