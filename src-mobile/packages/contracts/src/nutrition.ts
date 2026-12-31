import { z } from "zod";

import { localDateSchema } from "./date.js";

export const nutritionMealTypeSchema = z.enum(["breakfast", "lunch", "dinner", "snack", "other"]);

export const foodTypeSchema = z.enum(["solid", "liquid", "unit"]);

export const foodCatalogItemSchema = z.object({
  emoji: z.string().min(1).max(16),
  englishName: z.string().min(1).max(240),
  id: z.number().int().positive(),
  kcalPer100g: z.number().int().nonnegative().max(100_000),
  name: z.string().min(1).max(240),
  type: foodTypeSchema,
  weightPerUnit: z.number().nonnegative(),
});

export const foodCatalogQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(60).default(24),
  query: z.string().trim().max(80).default(""),
});

export const foodCatalogResponseSchema = z.object({
  data: z.object({
    hasMore: z.boolean(),
    items: z.array(foodCatalogItemSchema),
  }),
});

export const nutritionMealItemInputSchema = z.object({
  foodId: z.number().int().positive(),
  grams: z.number().int().min(1).max(5_000),
});

export const createNutritionMealRequestSchema = z
  .object({
    items: z.array(nutritionMealItemInputSchema).min(1).max(50),
    localDate: localDateSchema,
    name: z.string().trim().min(1).max(80),
  })
  .superRefine((value, context) => {
    const foodIds = value.items.map((item) => item.foodId);
    if (new Set(foodIds).size !== foodIds.length) {
      context.addIssue({
        code: "custom",
        message: "Aynı yiyecek bir öğüne birden fazla kez eklenemez.",
        path: ["items"],
      });
    }
  });

export const nutritionMealItemSchema = z.object({
  calories: z.number().int().nonnegative(),
  emoji: z.string().min(1).max(16),
  englishName: z.string().min(1).max(240),
  foodId: z.number().int().positive(),
  foodName: z.string().min(1).max(240),
  grams: z.number().int().positive(),
  id: z.string().min(1),
  kcalPer100g: z.number().int().nonnegative(),
});

export const nutritionMealSchema = z.object({
  createdAt: z.iso.datetime(),
  id: z.string().min(1),
  itemCount: z.number().int().nonnegative(),
  items: z.array(nutritionMealItemSchema),
  localDate: localDateSchema,
  name: z.string().min(1).max(80),
  totalCalories: z.number().int().nonnegative(),
  totalGrams: z.number().int().nonnegative(),
  updatedAt: z.iso.datetime(),
});

export const nutritionMealResponseSchema = z.object({ data: nutritionMealSchema });
export const nutritionMealListResponseSchema = z.object({
  data: z.object({
    from: localDateSchema,
    items: z.array(nutritionMealSchema),
    to: localDateSchema,
  }),
});

export const nutritionMealRangeQuerySchema = z
  .object({ from: localDateSchema, to: localDateSchema })
  .refine((value) => value.from <= value.to, {
    message: "Başlangıç tarihi bitiş tarihinden sonra olamaz.",
    path: ["from"],
  });

export const nutritionMealIdParamsSchema = z.object({ mealId: z.string().min(1) });

const nutritionEntryInputFieldsSchema = z.object({
  calories: z.number().int().nonnegative().max(100_000).nullable().optional(),
  localDate: localDateSchema,
  mealType: nutritionMealTypeSchema.nullable().optional(),
  note: z.string().trim().min(1).max(1_000).nullable().optional(),
});

function requireNoteOrCalories(
  value: { calories?: number | null | undefined; note?: string | null | undefined },
  context: z.RefinementCtx,
) {
  if (value.calories === null || value.calories === undefined) {
    if (!value.note) {
      context.addIssue({
        code: "custom",
        message: "Not veya kalori bilgilerinden en az birini girin.",
        path: ["note"],
      });
    }
  }
}

export const createNutritionEntryRequestSchema =
  nutritionEntryInputFieldsSchema.superRefine(requireNoteOrCalories);

export const updateNutritionEntryRequestSchema = nutritionEntryInputFieldsSchema
  .partial()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Güncellenecek en az bir alan gönderin.",
        path: ["request"],
      });
    }
  });

export const nutritionEntrySchema = z.object({
  calories: z.number().int().nonnegative().nullable(),
  id: z.string().min(1),
  localDate: localDateSchema,
  mealType: nutritionMealTypeSchema.nullable(),
  note: z.string().nullable(),
  recordedAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const nutritionSummarySchema = z.object({
  entriesWithCalories: z.number().int().nonnegative(),
  entriesWithoutCalories: z.number().int().nonnegative(),
  entryCount: z.number().int().nonnegative(),
  hasIncompleteCalories: z.boolean(),
  knownCaloriesTotal: z.number().int().nonnegative().nullable(),
});

export const nutritionDaySchema = z.object({
  date: localDateSchema,
  items: z.array(nutritionEntrySchema),
  summary: nutritionSummarySchema,
});

export const nutritionEntryResponseSchema = z.object({ data: nutritionEntrySchema });
export const nutritionDayResponseSchema = z.object({ data: nutritionDaySchema });

export const nutritionDayQuerySchema = z.object({ date: localDateSchema });
export const nutritionEntryIdParamsSchema = z.object({
  entryId: z.string().min(1),
});

export type CreateNutritionEntryRequest = z.infer<typeof createNutritionEntryRequestSchema>;
export type CreateNutritionMealRequest = z.infer<typeof createNutritionMealRequestSchema>;
export type FoodCatalogItem = z.infer<typeof foodCatalogItemSchema>;
export type FoodCatalogResponse = z.infer<typeof foodCatalogResponseSchema>;
export type FoodType = z.infer<typeof foodTypeSchema>;
export type NutritionDay = z.infer<typeof nutritionDaySchema>;
export type NutritionDayResponse = z.infer<typeof nutritionDayResponseSchema>;
export type NutritionEntry = z.infer<typeof nutritionEntrySchema>;
export type NutritionEntryResponse = z.infer<typeof nutritionEntryResponseSchema>;
export type NutritionMealType = z.infer<typeof nutritionMealTypeSchema>;
export type NutritionMeal = z.infer<typeof nutritionMealSchema>;
export type NutritionMealItem = z.infer<typeof nutritionMealItemSchema>;
export type NutritionSummary = z.infer<typeof nutritionSummarySchema>;
export type UpdateNutritionEntryRequest = z.infer<typeof updateNutritionEntryRequestSchema>;
