import { afterEach, describe, expect, it } from "vitest";

import { createTestUser } from "../../src-backend/src/test/support/auth.ts";
import { startTestApi, type TestApi } from "../../src-backend/src/test/support/test-api.ts";
import { createActivityService } from "../../src-mobile/apps/web/src/features/activity/activity-service.ts";
import { createNutritionService } from "../../src-mobile/apps/web/src/features/nutrition/nutrition-service.ts";
import { ApiClient } from "../../src-mobile/apps/web/src/shared/api/client.ts";

let api: TestApi | undefined;

afterEach(async () => api?.close());

describe("web and API nutrition flow", () => {
  it("persists CRUD and exposes honest calorie coverage through Today v3", async () => {
    api = await startTestApi({ environment: { DEFAULT_TIMEZONE: "Europe/Istanbul" } });
    const { cookie } = await createTestUser(api, { email: "web-nutrition@ohhike.local" });
    const client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });
    const nutrition = createNutritionService(client);
    const activity = createActivityService(client);
    const requestOptions = { headers: { cookie } };

    const noteOnly = await nutrition.create(
      { localDate: "2026-08-11", mealType: "lunch", note: "Çorba ve salata" },
      requestOptions,
    );
    const calorieOnly = await nutrition.create(
      { calories: 700, localDate: "2026-08-11" },
      requestOptions,
    );

    const day = await nutrition.listDay("2026-08-11", requestOptions);
    expect(day.items.map((entry) => entry.id)).toEqual(
      expect.arrayContaining([noteOnly.id, calorieOnly.id]),
    );
    expect(day.summary).toMatchObject({
      entriesWithoutCalories: 1,
      hasIncompleteCalories: true,
      knownCaloriesTotal: 700,
    });

    const updated = await nutrition.update(
      noteOnly.id,
      { calories: 350, note: "Çorba" },
      requestOptions,
    );
    expect(updated.calories).toBe(350);

    const today = await activity.today("2026-08-11", requestOptions);
    expect(today.nutritionEntries).toHaveLength(2);
    expect(today.nutritionSummary).toMatchObject({
      entriesWithoutCalories: 0,
      hasIncompleteCalories: false,
      knownCaloriesTotal: 1050,
    });

    await nutrition.delete(calorieOnly.id, requestOptions);
    expect((await nutrition.listDay("2026-08-11", requestOptions)).items).toHaveLength(1);
  });
});
