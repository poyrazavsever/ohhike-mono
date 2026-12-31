import type { DatabaseResources } from "../db/client.js";

export interface NutritionMealInsertItem {
  calories: number;
  emoji: string;
  englishName: string;
  foodId: number;
  foodName: string;
  grams: number;
  id: string;
  kcalPer100g: number;
}

export interface NutritionMealInsert {
  id: string;
  items: NutritionMealInsertItem[];
  localDate: string;
  name: string;
  userId: string;
}

export interface NutritionMealJoinedRow {
  createdAt: number;
  id: string;
  itemCalories: number | null;
  itemEmoji: string | null;
  itemEnglishName: string | null;
  itemFoodId: number | null;
  itemFoodName: string | null;
  itemGrams: number | null;
  itemId: string | null;
  itemKcalPer100g: number | null;
  localDate: string;
  name: string;
  updatedAt: number;
}

export function createNutritionMealRepository(database: DatabaseResources) {
  const selectFields = `
    meal.id, meal.local_date AS localDate, meal.name,
    meal.created_at AS createdAt, meal.updated_at AS updatedAt,
    item.id AS itemId, item.food_id AS itemFoodId, item.food_name AS itemFoodName,
    item.english_name AS itemEnglishName, item.emoji AS itemEmoji,
    item.kcal_per_100g AS itemKcalPer100g, item.grams AS itemGrams,
    item.calories AS itemCalories
  `;

  return {
    create(values: NutritionMealInsert) {
      const createTransaction = database.sqlite.transaction(() => {
        const now = Date.now();
        database.sqlite
          .prepare(
            `INSERT INTO nutrition_meals (id, user_id, local_date, name, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run(values.id, values.userId, values.localDate, values.name, now, now);

        const insertItem = database.sqlite.prepare(
          `INSERT INTO nutrition_meal_items (
             id, meal_id, food_id, food_name, english_name, emoji,
             kcal_per_100g, grams, calories
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        );
        values.items.forEach((item) => {
          insertItem.run(
            item.id,
            values.id,
            item.foodId,
            item.foodName,
            item.englishName,
            item.emoji,
            item.kcalPer100g,
            item.grams,
            item.calories,
          );
        });
      });
      createTransaction();
      return this.getById(values.userId, values.id);
    },

    delete(userId: string, mealId: string) {
      return (
        database.sqlite
          .prepare("DELETE FROM nutrition_meals WHERE user_id = ? AND id = ?")
          .run(userId, mealId).changes > 0
      );
    },

    getById(userId: string, mealId: string) {
      return database.sqlite
        .prepare(
          `SELECT ${selectFields}
           FROM nutrition_meals AS meal
           LEFT JOIN nutrition_meal_items AS item ON item.meal_id = meal.id
           WHERE meal.user_id = ? AND meal.id = ?
           ORDER BY item.rowid`,
        )
        .all(userId, mealId) as NutritionMealJoinedRow[];
    },

    listRange(userId: string, from: string, to: string) {
      return database.sqlite
        .prepare(
          `SELECT ${selectFields}
           FROM nutrition_meals AS meal
           LEFT JOIN nutrition_meal_items AS item ON item.meal_id = meal.id
           WHERE meal.user_id = ? AND meal.local_date BETWEEN ? AND ?
           ORDER BY meal.local_date DESC, meal.created_at DESC, item.rowid`,
        )
        .all(userId, from, to) as NutritionMealJoinedRow[];
    },
  };
}

export type NutritionMealRepository = ReturnType<typeof createNutritionMealRepository>;
