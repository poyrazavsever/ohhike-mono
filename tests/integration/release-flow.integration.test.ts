import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { createTestUser } from "../../src-backend/src/test/support/auth.ts";
import { startTestApi, type TestApi } from "../../src-backend/src/test/support/test-api.ts";
import { createActivityService } from "../../src-mobile/apps/web/src/features/activity/activity-service.ts";
import { createAuthService } from "../../src-mobile/apps/web/src/features/auth/auth-service.ts";
import { createNutritionService } from "../../src-mobile/apps/web/src/features/nutrition/nutrition-service.ts";
import { createPlanningService } from "../../src-mobile/apps/web/src/features/planning/planning-service.ts";
import { ApiClient } from "../../src-mobile/apps/web/src/shared/api/client.ts";

let api: TestApi | undefined;
let temporaryDirectory: string | undefined;

afterEach(async () => {
  await api?.close();
  if (temporaryDirectory) await rm(temporaryDirectory, { force: true, recursive: true });
});

describe("Phase 7 clean release flow", () => {
  it("persists auth, preferences, activity, plan and nutrition through an API restart", async () => {
    temporaryDirectory = await mkdtemp(join(tmpdir(), "ohhike-release-flow-"));
    const databasePath = join(temporaryDirectory, "release.sqlite");
    api = await startTestApi({ databasePath });
    const { cookie } = await createTestUser(api, { email: "release-flow@ohhike.local" });
    let client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });
    const options = { headers: { cookie } };

    await createAuthService(client).updatePreferences(
      { theme: "dark", timezone: "Europe/Istanbul" },
      options,
    );
    await createActivityService(client).create(
      {
        distanceMeters: 1800,
        durationSeconds: 1200,
        kind: "walk",
        startedAt: "2026-08-12T07:00:00.000Z",
      },
      options,
    );
    await createPlanningService(client).create(
      { category: "activity", localDate: "2026-08-12", title: "Öğle yürüyüşü" },
      options,
    );
    await createNutritionService(client).create(
      { calories: 500, localDate: "2026-08-12", mealType: "lunch" },
      options,
    );

    await api.close();
    api = await startTestApi({ databasePath });
    client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });

    expect((await createAuthService(client).getMe(options))?.preferences).toEqual({
      theme: "dark",
      timezone: "Europe/Istanbul",
    });
    const today = await createActivityService(client).today("2026-08-12", options);
    expect(today.activities).toHaveLength(1);
    expect(today.planItems).toHaveLength(1);
    expect(today.nutritionEntries).toHaveLength(1);
    expect(today.nutritionSummary.knownCaloriesTotal).toBe(500);
  });
});
