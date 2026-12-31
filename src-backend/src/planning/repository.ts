import { and, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";

import type { DatabaseResources } from "../db/client.js";
import { planItems, weeklyPlans } from "../db/schema.js";

export type PlanItemRow = typeof planItems.$inferSelect;
export type WeeklyPlanRow = typeof weeklyPlans.$inferSelect;

export interface PlanItemInsert {
  category: PlanItemRow["category"];
  id: string;
  localDate: string;
  position: number;
  target: string | null;
  title: string;
  weeklyPlanId: string;
}

export interface PlanItemPatch {
  category?: PlanItemRow["category"];
  completedAt?: Date | null;
  localDate?: string;
  position?: number;
  target?: string | null;
  title?: string;
  weeklyPlanId?: string;
}

export function createPlanningRepository(database: DatabaseResources) {
  return {
    async createItem(values: PlanItemInsert) {
      await database.db.insert(planItems).values(values);
      const created = await this.getItemById(values.id);
      if (!created) throw new Error("Plan maddesi oluşturulduktan sonra okunamadı.");
      return created;
    },

    async deleteItem(userId: string, planItemId: string) {
      const existing = await this.getUserItemById(userId, planItemId);
      if (!existing) return false;

      const result = await database.db.delete(planItems).where(eq(planItems.id, planItemId));
      return result.changes > 0;
    },

    async ensureWeek(userId: string, weekStart: string) {
      const existing = await this.getWeek(userId, weekStart);
      if (existing) return existing;

      const id = randomUUID();
      await database.db
        .insert(weeklyPlans)
        .values({ id, userId, weekStart })
        .onConflictDoNothing({
          target: [weeklyPlans.userId, weeklyPlans.weekStart],
        });

      const created = await this.getWeek(userId, weekStart);
      if (!created) throw new Error("Haftalık plan oluşturulamadı.");
      return created;
    },

    async getItemById(planItemId: string) {
      const [item] = await database.db
        .select()
        .from(planItems)
        .where(eq(planItems.id, planItemId))
        .limit(1);

      return item;
    },

    async getUserItemById(userId: string, planItemId: string) {
      const [row] = await database.db
        .select({ item: planItems, plan: weeklyPlans })
        .from(planItems)
        .innerJoin(weeklyPlans, eq(planItems.weeklyPlanId, weeklyPlans.id))
        .where(and(eq(weeklyPlans.userId, userId), eq(planItems.id, planItemId)))
        .limit(1);

      return row;
    },

    async getWeek(userId: string, weekStart: string) {
      const [week] = await database.db
        .select()
        .from(weeklyPlans)
        .where(and(eq(weeklyPlans.userId, userId), eq(weeklyPlans.weekStart, weekStart)))
        .limit(1);

      return week;
    },

    async listItemsByLocalDate(userId: string, localDate: string) {
      return database.db
        .select({ item: planItems, plan: weeklyPlans })
        .from(planItems)
        .innerJoin(weeklyPlans, eq(planItems.weeklyPlanId, weeklyPlans.id))
        .where(and(eq(weeklyPlans.userId, userId), eq(planItems.localDate, localDate)))
        .orderBy(planItems.position, planItems.createdAt);
    },

    async listItemsForWeek(userId: string, weekStart: string) {
      const week = await this.getWeek(userId, weekStart);
      if (!week) return [];

      return database.db
        .select()
        .from(planItems)
        .where(eq(planItems.weeklyPlanId, week.id))
        .orderBy(planItems.localDate, planItems.position, planItems.createdAt);
    },

    async nextPosition(weeklyPlanId: string, localDate: string) {
      const [result] = await database.db
        .select({ value: sql<number>`coalesce(max(${planItems.position}), -1) + 1` })
        .from(planItems)
        .where(and(eq(planItems.weeklyPlanId, weeklyPlanId), eq(planItems.localDate, localDate)));

      return result?.value ?? 0;
    },

    async updateItem(userId: string, planItemId: string, patch: PlanItemPatch) {
      const existing = await this.getUserItemById(userId, planItemId);
      if (!existing) return undefined;

      await database.db.update(planItems).set(patch).where(eq(planItems.id, planItemId));
      return this.getUserItemById(userId, planItemId);
    },
  };
}

export type PlanningRepository = ReturnType<typeof createPlanningRepository>;
