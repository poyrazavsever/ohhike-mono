import {
  activityListResponseSchema,
  activityResponseSchema,
  apiErrorResponseSchema,
  meResponseSchema,
  todayViewResponseSchema,
} from "@ohhike/contracts";
import { afterEach, describe, expect, it } from "vitest";

import { startTestApi, type TestApi } from "../test/support/test-api.js";
import { createTestUser } from "../test/support/auth.js";

const runningApis: TestApi[] = [];

afterEach(async () => {
  while (runningApis.length) await runningApis.pop()?.close();
});

async function api(options?: Parameters<typeof startTestApi>[0]) {
  const instance = await startTestApi(options);
  runningApis.push(instance);
  return instance;
}

function apiRequest(instance: TestApi, cookie: string, path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("cookie", cookie);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");

  return fetch(`${instance.baseUrl}/api/v1${path}`, {
    ...init,
    headers,
  });
}

async function getMe(instance: TestApi, cookie: string) {
  const response = await apiRequest(instance, cookie, "/me");
  return meResponseSchema.parse(await response.json()).data;
}

describe("activity HTTP API", () => {
  it("creates, lists, reads, updates and deletes a real activity", async () => {
    const instance = await api();
    const { cookie } = await createTestUser(instance, {
      email: "activity-crud@ohhike.local",
      name: "Activity CRUD",
    });

    const createResponse = await apiRequest(instance, cookie, "/activities", {
      body: JSON.stringify({
        distanceMeters: 2400,
        durationSeconds: 1800,
        kind: "walk",
        note: "Sabah yürüyüşü",
        startedAt: "2026-08-11T07:30:00.000Z",
      }),
      method: "POST",
    });
    expect(createResponse.status).toBe(201);
    const created = activityResponseSchema.parse(await createResponse.json()).data;
    expect(created).toMatchObject({
      customKind: null,
      distanceMeters: 2400,
      durationSeconds: 1800,
      kind: "walk",
      note: "Sabah yürüyüşü",
      startedAt: "2026-08-11T07:30:00.000Z",
    });

    const listResponse = await apiRequest(
      instance,
      cookie,
      "/activities?from=2026-08-11T00:00:00.000Z&to=2026-08-12T00:00:00.000Z",
    );
    expect(activityListResponseSchema.parse(await listResponse.json()).data.items).toHaveLength(1);

    const readResponse = await apiRequest(instance, cookie, `/activities/${created.id}`);
    expect(activityResponseSchema.parse(await readResponse.json()).data.id).toBe(created.id);

    const updateResponse = await apiRequest(instance, cookie, `/activities/${created.id}`, {
      body: JSON.stringify({
        customKind: "Tırmanış",
        distanceMeters: null,
        durationSeconds: 2700,
        kind: "custom",
      }),
      method: "PATCH",
    });
    const updated = activityResponseSchema.parse(await updateResponse.json()).data;
    expect(updated).toMatchObject({
      customKind: "Tırmanış",
      distanceMeters: null,
      durationSeconds: 2700,
      kind: "custom",
    });

    const deleteResponse = await apiRequest(instance, cookie, `/activities/${created.id}`, {
      method: "DELETE",
    });
    expect(deleteResponse.status).toBe(204);

    const missingResponse = await apiRequest(instance, cookie, `/activities/${created.id}`);
    expect(missingResponse.status).toBe(404);
    expect(apiErrorResponseSchema.parse(await missingResponse.json()).error.code).toBe(
      "ACTIVITY_NOT_FOUND",
    );
  });

  it("enforces validation, database constraints and user ownership", async () => {
    const instance = await api();
    const first = await createTestUser(instance, { email: "activity-one@ohhike.local" });
    const second = await createTestUser(instance, { email: "activity-two@ohhike.local" });
    const firstUser = await getMe(instance, first.cookie);

    const invalidResponse = await apiRequest(instance, first.cookie, "/activities", {
      body: JSON.stringify({
        durationSeconds: 0,
        kind: "custom",
        startedAt: "2026-08-11T07:30:00.000Z",
      }),
      method: "POST",
    });
    expect(invalidResponse.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await invalidResponse.json()).error.fieldErrors).toEqual(
      expect.objectContaining({
        customKind: "Serbest aktivite için ad girin.",
        durationSeconds: expect.any(String),
      }),
    );

    expect(() =>
      instance.database.sqlite
        .prepare(
          "insert into activities (id, user_id, kind, started_at, duration_seconds) values (?, ?, ?, ?, ?)",
        )
        .run("invalid-duration", firstUser.user.id, "walk", Date.now(), 0),
    ).toThrow();

    const createResponse = await apiRequest(instance, first.cookie, "/activities", {
      body: JSON.stringify({
        durationSeconds: 1200,
        kind: "fitness",
        startedAt: "2026-08-11T09:00:00.000Z",
      }),
      method: "POST",
    });
    const created = activityResponseSchema.parse(await createResponse.json()).data;

    const otherUserRead = await apiRequest(instance, second.cookie, `/activities/${created.id}`);
    expect(otherUserRead.status).toBe(404);

    const otherUserDelete = await apiRequest(instance, second.cookie, `/activities/${created.id}`, {
      method: "DELETE",
    });
    expect(otherUserDelete.status).toBe(404);
  });

  it("builds Today from the user's local timezone across a DST boundary", async () => {
    const instance = await api({ environment: { DEFAULT_TIMEZONE: "America/New_York" } });
    const { cookie } = await createTestUser(instance, { email: "dst@ohhike.local" });

    for (const startedAt of [
      "2026-03-08T04:59:00.000Z",
      "2026-03-08T05:00:00.000Z",
      "2026-03-09T03:59:00.000Z",
      "2026-03-09T04:00:00.000Z",
    ]) {
      const response = await apiRequest(instance, cookie, "/activities", {
        body: JSON.stringify({
          durationSeconds: 600,
          kind: "run",
          startedAt,
        }),
        method: "POST",
      });
      expect(response.status).toBe(201);
    }

    const todayResponse = await apiRequest(instance, cookie, "/today?date=2026-03-08");
    expect(todayResponse.status).toBe(200);
    const today = todayViewResponseSchema.parse(await todayResponse.json()).data;

    expect(today.timezone).toBe("America/New_York");
    expect(today.activities.map((activity) => activity.startedAt)).toEqual([
      "2026-03-09T03:59:00.000Z",
      "2026-03-08T05:00:00.000Z",
    ]);
    expect(today.summary).toEqual({
      activityCount: 2,
      totalDistanceMeters: 0,
      totalDurationSeconds: 1200,
    });
  });
});
