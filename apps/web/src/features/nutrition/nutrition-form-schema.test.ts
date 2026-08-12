import { describe, expect, it } from "vitest";

import { formValuesToNutritionRequest, nutritionFormSchema } from "./nutrition-form-schema";

describe("nutrition form schema", () => {
  it("accepts note-only, calorie-only and combined entries", () => {
    expect(
      formValuesToNutritionRequest({
        calories: "",
        localDate: "2026-08-11",
        mealType: "lunch",
        note: "  Çorba ve salata  ",
      }),
    ).toEqual({
      calories: null,
      localDate: "2026-08-11",
      mealType: "lunch",
      note: "Çorba ve salata",
    });

    expect(
      formValuesToNutritionRequest({
        calories: 0,
        localDate: "2026-08-11",
        mealType: "",
        note: "",
      }),
    ).toEqual({ calories: 0, localDate: "2026-08-11", mealType: null, note: null });
  });

  it("rejects an empty entry and negative calories", () => {
    expect(
      nutritionFormSchema.safeParse({
        calories: "",
        localDate: "2026-08-11",
        mealType: "",
        note: "",
      }).success,
    ).toBe(false);

    expect(
      nutritionFormSchema.safeParse({
        calories: -1,
        localDate: "2026-08-11",
        mealType: "",
        note: "",
      }).success,
    ).toBe(false);
  });
});
