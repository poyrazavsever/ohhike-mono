import { eq } from "drizzle-orm";

import type { DatabaseResources } from "../db/client.js";
import { userPreferences } from "../db/schema.js";

export interface UserPreferencesPatch {
  theme?: "system" | "light" | "dark" | undefined;
  timezone?: string | undefined;
}

export async function ensureUserPreferences(
  database: DatabaseResources,
  userId: string,
  defaultTimezone: string,
) {
  await database.db
    .insert(userPreferences)
    .values({
      theme: "system",
      timezone: defaultTimezone,
      userId,
    })
    .onConflictDoNothing({ target: userPreferences.userId });

  const [preferences] = await database.db
    .select({
      theme: userPreferences.theme,
      timezone: userPreferences.timezone,
    })
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  if (!preferences) throw new Error("Kullanıcı tercihleri oluşturulamadı.");
  return preferences;
}

export async function updateUserPreferences(
  database: DatabaseResources,
  userId: string,
  defaultTimezone: string,
  patch: UserPreferencesPatch,
) {
  await ensureUserPreferences(database, userId, defaultTimezone);
  await database.db.update(userPreferences).set(patch).where(eq(userPreferences.userId, userId));

  return ensureUserPreferences(database, userId, defaultTimezone);
}
