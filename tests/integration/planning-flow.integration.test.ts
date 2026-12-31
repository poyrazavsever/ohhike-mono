import { afterEach, describe, expect, it } from "vitest";

import { startTestApi, type TestApi } from "../../src-backend/src/test/support/test-api.ts";
import { createTestUser } from "../../src-backend/src/test/support/auth.ts";
import { createActivityService } from "../../src-mobile/apps/web/src/features/activity/activity-service.ts";
import { createPlanningService } from "../../src-mobile/apps/web/src/features/planning/planning-service.ts";
import { ApiClient } from "../../src-mobile/apps/web/src/shared/api/client.ts";

let api: TestApi | undefined;

afterEach(async () => api?.close());

describe("web and API planning flow", () => {
  it("plans, completes, moves and sees the same item in Today v2 through real Express and SQLite", async () => {
    api = await startTestApi({ environment: { DEFAULT_TIMEZONE: "Europe/Istanbul" } });
    const { cookie } = await createTestUser(api, { email: "web-planning@ohhike.local" });
    const client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });
    const planning = createPlanningService(client);
    const activity = createActivityService(client);
    const requestOptions = { headers: { cookie } };

    const created = await planning.create(
      {
        category: "activity",
        localDate: "2026-08-11",
        target: "20 dakika",
        title: "Akşam yürüyüşü",
      },
      requestOptions,
    );
    expect(created.weekStart).toBe("2026-08-10");

    const completed = await planning.complete(created.id, { completed: true }, requestOptions);
    expect(completed.completedAt).toEqual(expect.any(String));

    const moved = await planning.move(created.id, { localDate: "2026-08-12" }, requestOptions);
    expect(moved.localDate).toBe("2026-08-12");

    const week = await planning.getWeek("2026-08-10", requestOptions);
    expect(week.summary).toEqual({ completedCount: 1, totalCount: 1 });
    expect(week.days.find((day) => day.date === "2026-08-12")?.items[0]?.id).toBe(created.id);

    expect((await activity.today("2026-08-11", requestOptions)).planItems).toHaveLength(0);
    expect((await activity.today("2026-08-12", requestOptions)).planItems[0]?.id).toBe(created.id);

    await planning.delete(created.id, requestOptions);
    expect((await planning.getWeek("2026-08-10", requestOptions)).summary.totalCount).toBe(0);
  });
});
