import { afterEach, describe, expect, it } from "vitest";

import { startTestApi, type TestApi } from "../../src-backend/src/test/support/test-api.ts";
import { createTestUser } from "../../src-backend/src/test/support/auth.ts";
import { createActivityService } from "../../src-mobile/apps/web/src/features/activity/activity-service.ts";
import { ApiClient } from "../../src-mobile/apps/web/src/shared/api/client.ts";

let api: TestApi | undefined;

afterEach(async () => api?.close());

describe("web and API activity flow", () => {
  it("creates, reads through Today, updates and deletes using real Express and SQLite", async () => {
    api = await startTestApi({ environment: { DEFAULT_TIMEZONE: "Europe/Istanbul" } });
    const { cookie } = await createTestUser(api, { email: "web-activity@ohhike.local" });
    const client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });
    const service = createActivityService(client);
    const requestOptions = { headers: { cookie } };

    const created = await service.create(
      {
        distanceMeters: 2200,
        durationSeconds: 1500,
        kind: "walk",
        note: "Web integration",
        startedAt: "2026-08-11T07:30:00.000Z",
      },
      requestOptions,
    );
    expect(created.kind).toBe("walk");

    const today = await service.today("2026-08-11", requestOptions);
    expect(today.activities.map((activity) => activity.id)).toEqual([created.id]);
    expect(today.summary.totalDurationSeconds).toBe(1500);

    const updated = await service.update(
      created.id,
      { customKind: "Yoga", distanceMeters: null, kind: "custom" },
      requestOptions,
    );
    expect(updated).toMatchObject({ customKind: "Yoga", distanceMeters: null, kind: "custom" });

    const listed = await service.list(
      "2026-08-11T00:00:00.000Z",
      "2026-08-12T00:00:00.000Z",
      requestOptions,
    );
    expect(listed).toHaveLength(1);

    await service.delete(created.id, requestOptions);
    expect((await service.today("2026-08-11", requestOptions)).activities).toHaveLength(0);
  });
});
