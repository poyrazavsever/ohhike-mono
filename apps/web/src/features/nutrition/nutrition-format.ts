import type { NutritionMealType } from "@ohhike/contracts";

export const nutritionMealTypeLabels: Record<NutritionMealType, string> = {
  breakfast: "Kahvaltı",
  dinner: "Akşam yemeği",
  lunch: "Öğle yemeği",
  other: "Diğer",
  snack: "Ara öğün",
};

export function formatCalories(calories: number | null) {
  return calories === null ? "Kalori bilgisi yok" : `${calories.toLocaleString("tr-TR")} kcal`;
}
