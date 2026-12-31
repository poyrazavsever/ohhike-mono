import {
  createNutritionEntryRequestSchema,
  type CreateNutritionEntryRequest,
  type NutritionEntry,
} from "@ohhike/contracts";
import { z } from "zod";

export const nutritionFormSchema = z
  .object({
    calories: z.union([z.literal(""), z.coerce.number().int().nonnegative().max(100_000)]),
    localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Gün seçin."),
    mealType: z.enum(["", "breakfast", "lunch", "dinner", "snack", "other"]),
    note: z.string().trim().max(1_000).optional(),
  })
  .superRefine((value, context) => {
    if (value.calories === "" && !value.note) {
      context.addIssue({
        code: "custom",
        message: "Not veya kalori bilgilerinden en az birini girin.",
        path: ["note"],
      });
    }
  });

export type NutritionFormValues = z.infer<typeof nutritionFormSchema>;
export type NutritionFormInputValues = z.input<typeof nutritionFormSchema>;

export function getDefaultNutritionFormValues(localDate: string): NutritionFormValues {
  return { calories: "", localDate, mealType: "", note: "" };
}

export function nutritionEntryToFormValues(entry: NutritionEntry): NutritionFormValues {
  return {
    calories: entry.calories ?? "",
    localDate: entry.localDate,
    mealType: entry.mealType ?? "",
    note: entry.note ?? "",
  };
}

export function formValuesToNutritionRequest(
  values: NutritionFormValues,
): CreateNutritionEntryRequest {
  return createNutritionEntryRequestSchema.parse({
    calories: values.calories === "" ? null : Number(values.calories),
    localDate: values.localDate,
    mealType: values.mealType || null,
    note: values.note?.trim() || null,
  });
}
