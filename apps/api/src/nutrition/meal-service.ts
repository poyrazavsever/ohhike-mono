import {
  createNutritionMealRequestSchema,
  nutritionMealListResponseSchema,
  nutritionMealResponseSchema,
  type CreateNutritionMealRequest,
  type NutritionMeal,
} from "@ohhike/contracts";
import { randomUUID } from "node:crypto";

import { HttpError } from "../http/errors.js";
import type { FoodCatalogRepository } from "./catalog.js";
import type { NutritionMealJoinedRow, NutritionMealRepository } from "./meal-repository.js";

function rowsToMeals(rows: NutritionMealJoinedRow[]) {
  const meals = new Map<string, NutritionMeal>();
  rows.forEach((row) => {
    let meal = meals.get(row.id);
    if (!meal) {
      meal = {
        createdAt: new Date(row.createdAt).toISOString(),
        id: row.id,
        itemCount: 0,
        items: [],
        localDate: row.localDate,
        name: row.name,
        totalCalories: 0,
        totalGrams: 0,
        updatedAt: new Date(row.updatedAt).toISOString(),
      };
      meals.set(row.id, meal);
    }

    if (
      row.itemId &&
      row.itemFoodId !== null &&
      row.itemFoodName &&
      row.itemEnglishName &&
      row.itemEmoji &&
      row.itemKcalPer100g !== null &&
      row.itemGrams !== null &&
      row.itemCalories !== null
    ) {
      meal.items.push({
        calories: row.itemCalories,
        emoji: row.itemEmoji,
        englishName: row.itemEnglishName,
        foodId: row.itemFoodId,
        foodName: row.itemFoodName,
        grams: row.itemGrams,
        id: row.itemId,
        kcalPer100g: row.itemKcalPer100g,
      });
      meal.itemCount += 1;
      meal.totalCalories += row.itemCalories;
      meal.totalGrams += row.itemGrams;
    }
  });

  return [...meals.values()].map((meal) => nutritionMealResponseSchema.parse({ data: meal }).data);
}

function rangeInDays(from: string, to: string) {
  return Math.floor((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function createNutritionMealService(
  repository: NutritionMealRepository,
  catalog: FoodCatalogRepository,
) {
  return {
    create(userId: string, input: CreateNutritionMealRequest) {
      const parsed = createNutritionMealRequestSchema.parse(input);
      const foods = catalog.getByIds(parsed.items.map((item) => item.foodId));
      const foodsById = new Map(foods.map((food) => [food.id, food]));
      const missingFood = parsed.items.find((item) => !foodsById.has(item.foodId));
      if (missingFood) {
        throw new HttpError(400, "FOOD_NOT_FOUND", "Seçilen yiyecek katalogda bulunamadı.", {
          fieldErrors: { foodId: String(missingFood.foodId) },
        });
      }

      const rowItems = parsed.items.map((item) => {
        const food = foodsById.get(item.foodId)!;
        return {
          calories: Math.round((food.kcalPer100g * item.grams) / 100),
          emoji: food.emoji,
          englishName: food.englishName,
          foodId: food.id,
          foodName: food.name,
          grams: item.grams,
          id: randomUUID(),
          kcalPer100g: food.kcalPer100g,
        };
      });
      const rows = repository.create({
        id: randomUUID(),
        items: rowItems,
        localDate: parsed.localDate,
        name: parsed.name.trim(),
        userId,
      });
      const [meal] = rowsToMeals(rows);
      if (!meal) throw new Error("Öğün oluşturulduktan sonra okunamadı.");
      return meal;
    },

    delete(userId: string, mealId: string) {
      if (!repository.delete(userId, mealId)) {
        throw new HttpError(404, "NUTRITION_MEAL_NOT_FOUND", "Öğün bulunamadı.");
      }
    },

    listRange(userId: string, from: string, to: string) {
      if (rangeInDays(from, to) > 366) {
        throw new HttpError(
          400,
          "DATE_RANGE_TOO_LARGE",
          "En fazla 366 günlük aralık seçebilirsiniz.",
        );
      }
      return nutritionMealListResponseSchema.parse({
        data: { from, items: rowsToMeals(repository.listRange(userId, from, to)), to },
      }).data;
    },
  };
}

export type NutritionMealService = ReturnType<typeof createNutritionMealService>;
