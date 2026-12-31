import {
  foodCatalogResponseSchema,
  nutritionMealListResponseSchema,
  nutritionMealResponseSchema,
  nutritionDayResponseSchema,
  nutritionEntryResponseSchema,
  type CreateNutritionEntryRequest,
  type CreateNutritionMealRequest,
  type FoodCatalogItem,
  type NutritionDay,
  type NutritionEntry,
  type NutritionMeal,
  type UpdateNutritionEntryRequest,
} from "@ohhike/contracts";

import { apiClient, type ApiClient, type RequestOptions } from "@/shared/api/client";

export const nutritionQueryKeys = {
  all: ["nutrition"] as const,
  catalog: (query: string) => [...nutritionQueryKeys.all, "catalog", query] as const,
  day: (date: string) => [...nutritionQueryKeys.all, "day", date] as const,
  meals: (from: string, to: string) => [...nutritionQueryKeys.all, "meals", from, to] as const,
};

export function createNutritionService(client: ApiClient) {
  return {
    async create(
      input: CreateNutritionEntryRequest,
      options?: RequestOptions,
    ): Promise<NutritionEntry> {
      return (await client.post("/nutrition-entries", input, nutritionEntryResponseSchema, options))
        .data;
    },

    async delete(entryId: string, options?: RequestOptions): Promise<void> {
      await client.delete(`/nutrition-entries/${entryId}`, options);
    },

    async createMeal(
      input: CreateNutritionMealRequest,
      options?: RequestOptions,
    ): Promise<NutritionMeal> {
      return (await client.post("/nutrition-meals", input, nutritionMealResponseSchema, options))
        .data;
    },

    async deleteMeal(mealId: string, options?: RequestOptions): Promise<void> {
      await client.delete(`/nutrition-meals/${mealId}`, options);
    },

    async get(entryId: string, options?: RequestOptions): Promise<NutritionEntry> {
      return (
        await client.get(`/nutrition-entries/${entryId}`, nutritionEntryResponseSchema, options)
      ).data;
    },

    async listDay(date: string, options?: RequestOptions): Promise<NutritionDay> {
      const params = new URLSearchParams({ date });
      return (await client.get(`/nutrition-entries?${params}`, nutritionDayResponseSchema, options))
        .data;
    },

    async listMeals(from: string, to: string, options?: RequestOptions): Promise<NutritionMeal[]> {
      const params = new URLSearchParams({ from, to });
      return (
        await client.get(`/nutrition-meals?${params}`, nutritionMealListResponseSchema, options)
      ).data.items;
    },

    async searchFoods(
      query: string,
      options?: RequestOptions,
    ): Promise<{ hasMore: boolean; items: FoodCatalogItem[] }> {
      const params = new URLSearchParams({ limit: "24", query });
      return (await client.get(`/foods?${params}`, foodCatalogResponseSchema, options)).data;
    },

    async update(
      entryId: string,
      input: UpdateNutritionEntryRequest,
      options?: RequestOptions,
    ): Promise<NutritionEntry> {
      return (
        await client.patch(
          `/nutrition-entries/${entryId}`,
          input,
          nutritionEntryResponseSchema,
          options,
        )
      ).data;
    },
  };
}

const nutritionService = createNutritionService(apiClient);

export const createNutritionEntry = nutritionService.create;
export const createNutritionMeal = nutritionService.createMeal;
export const deleteNutritionEntry = nutritionService.delete;
export const deleteNutritionMeal = nutritionService.deleteMeal;
export const getNutritionEntry = nutritionService.get;
export const listNutritionDay = nutritionService.listDay;
export const listNutritionMeals = nutritionService.listMeals;
export const searchFoods = nutritionService.searchFoods;
export const updateNutritionEntry = nutritionService.update;
