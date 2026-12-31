import { and, desc, eq } from "drizzle-orm";

import type { DatabaseResources } from "../db/client.js";
import { nutritionEntries } from "../db/schema.js";

export type NutritionEntryRow = typeof nutritionEntries.$inferSelect;

export interface NutritionEntryInsert {
  calories: number | null;
  id: string;
  localDate: string;
  mealType: NutritionEntryRow["mealType"];
  note: string | null;
  userId: string;
}

export interface NutritionEntryPatch {
  calories?: number | null;
  localDate?: string;
  mealType?: NutritionEntryRow["mealType"];
  note?: string | null;
}

export function createNutritionRepository(database: DatabaseResources) {
  return {
    async create(values: NutritionEntryInsert) {
      await database.db.insert(nutritionEntries).values(values);
      const created = await this.getById(values.userId, values.id);
      if (!created) throw new Error("Beslenme kaydı oluşturulduktan sonra okunamadı.");
      return created;
    },

    async delete(userId: string, entryId: string) {
      const result = await database.db
        .delete(nutritionEntries)
        .where(and(eq(nutritionEntries.userId, userId), eq(nutritionEntries.id, entryId)));

      return result.changes > 0;
    },

    async getById(userId: string, entryId: string) {
      const [entry] = await database.db
        .select()
        .from(nutritionEntries)
        .where(and(eq(nutritionEntries.userId, userId), eq(nutritionEntries.id, entryId)))
        .limit(1);

      return entry;
    },

    async listByDate(userId: string, localDate: string) {
      return database.db
        .select()
        .from(nutritionEntries)
        .where(and(eq(nutritionEntries.userId, userId), eq(nutritionEntries.localDate, localDate)))
        .orderBy(desc(nutritionEntries.recordedAt));
    },

    async update(userId: string, entryId: string, patch: NutritionEntryPatch) {
      await database.db
        .update(nutritionEntries)
        .set(patch)
        .where(and(eq(nutritionEntries.userId, userId), eq(nutritionEntries.id, entryId)));

      return this.getById(userId, entryId);
    },
  };
}

export type NutritionRepository = ReturnType<typeof createNutritionRepository>;
