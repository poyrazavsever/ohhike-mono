import { and, desc, eq, gte, lt } from "drizzle-orm";

import type { DatabaseResources } from "../db/client.js";
import { activities } from "../db/schema.js";

export type ActivityRow = typeof activities.$inferSelect;

export interface ActivityInsert {
  customKind: string | null;
  distanceMeters: number | null;
  durationSeconds: number;
  id: string;
  kind: ActivityRow["kind"];
  note: string | null;
  startedAt: Date;
  userId: string;
}

export interface ActivityPatch {
  customKind?: string | null;
  distanceMeters?: number | null;
  durationSeconds?: number;
  kind?: ActivityRow["kind"];
  note?: string | null;
  startedAt?: Date;
}

export function createActivityRepository(database: DatabaseResources) {
  return {
    async create(values: ActivityInsert) {
      await database.db.insert(activities).values(values);
      const created = await this.getById(values.userId, values.id);
      if (!created) throw new Error("Aktivite oluşturulduktan sonra okunamadı.");
      return created;
    },

    async delete(userId: string, activityId: string) {
      const result = await database.db
        .delete(activities)
        .where(and(eq(activities.userId, userId), eq(activities.id, activityId)));

      return result.changes > 0;
    },

    async getById(userId: string, activityId: string) {
      const [activity] = await database.db
        .select()
        .from(activities)
        .where(and(eq(activities.userId, userId), eq(activities.id, activityId)))
        .limit(1);

      return activity;
    },

    async listByRange(userId: string, from: Date, to: Date) {
      return database.db
        .select()
        .from(activities)
        .where(
          and(
            eq(activities.userId, userId),
            gte(activities.startedAt, from),
            lt(activities.startedAt, to),
          ),
        )
        .orderBy(desc(activities.startedAt));
    },

    async update(userId: string, activityId: string, patch: ActivityPatch) {
      await database.db
        .update(activities)
        .set(patch)
        .where(and(eq(activities.userId, userId), eq(activities.id, activityId)));

      return this.getById(userId, activityId);
    },
  };
}

export type ActivityRepository = ReturnType<typeof createActivityRepository>;
