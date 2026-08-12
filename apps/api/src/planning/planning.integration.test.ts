import {
  apiErrorResponseSchema,
  planItemResponseSchema,
  todayViewResponseSchema,
  weekResponseSchema,
} from "@ohhike/contracts";
import { afterEach, describe, expect, it } from "vitest";

import { createTestUser } from "../test/support/auth.js";
import { startTestApi, type TestApi } from "../test/support/test-api.js";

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

describe("planning HTTP API", () => {
  it("creates, updates, completes, moves and deletes plan items through a real week", async () => {
    const instance = await api();
    const { cookie } = await createTestUser(instance, { email: "planning@ohhike.local" });

    const emptyWeekResponse = await apiRequest(instance, cookie, "/weeks/2026-08-10");
    const emptyWeek = weekResponseSchema.parse(await emptyWeekResponse.json()).data;
    expect(emptyWeek.days).toHaveLength(7);
    expect(emptyWeek.summary).toEqual({ completedCount: 0, totalCount: 0 });

    const createResponse = await apiRequest(instance, cookie, "/plan-items", {
      body: JSON.stringify({
        category: "activity",
        localDate: "2026-08-11",
        target: "30 dakika",
        title: "Akşam yürüyüşü",
      }),
      method: "POST",
    });
    expect(createResponse.status).toBe(201);
    const created = planItemResponseSchema.parse(await createResponse.json()).data;
    expect(created).toMatchObject({
      category: "activity",
      completedAt: null,
      localDate: "2026-08-11",
      target: "30 dakika",
      title: "Akşam yürüyüşü",
      weekStart: "2026-08-10",
    });

    const updateResponse = await apiRequest(instance, cookie, `/plan-items/${created.id}`, {
      body: JSON.stringify({ target: "20 dakika", title: "Kısa yürüyüş" }),
      method: "PATCH",
    });
    expect(planItemResponseSchema.parse(await updateResponse.json()).data).toMatchObject({
      target: "20 dakika",
      title: "Kısa yürüyüş",
    });

    const completeResponse = await apiRequest(
      instance,
      cookie,
      `/plan-items/${created.id}/complete`,
      {
        body: JSON.stringify({ completed: true }),
        method: "PATCH",
      },
    );
    const completed = planItemResponseSchema.parse(await completeResponse.json()).data;
    expect(completed.completedAt).toEqual(expect.any(String));

    const moveResponse = await apiRequest(instance, cookie, `/plan-items/${created.id}/move`, {
      body: JSON.stringify({ localDate: "2026-08-12" }),
      method: "PATCH",
    });
    expect(planItemResponseSchema.parse(await moveResponse.json()).data.localDate).toBe(
      "2026-08-12",
    );

    const weekResponse = await apiRequest(instance, cookie, "/weeks/2026-08-10");
    const week = weekResponseSchema.parse(await weekResponse.json()).data;
    expect(week.summary).toEqual({ completedCount: 1, totalCount: 1 });
    expect(week.days.find((day) => day.date === "2026-08-12")?.items).toHaveLength(1);

    const deleteResponse = await apiRequest(instance, cookie, `/plan-items/${created.id}`, {
      method: "DELETE",
    });
    expect(deleteResponse.status).toBe(204);
    expect(
      weekResponseSchema.parse(
        await (await apiRequest(instance, cookie, "/weeks/2026-08-10")).json(),
      ).data.summary.totalCount,
    ).toBe(0);
  });

  it("returns Today v2 with plan items and keeps ownership/date boundaries", async () => {
    const instance = await api({ environment: { DEFAULT_TIMEZONE: "Europe/Istanbul" } });
    const first = await createTestUser(instance, { email: "plan-one@ohhike.local" });
    const second = await createTestUser(instance, { email: "plan-two@ohhike.local" });

    const createResponse = await apiRequest(instance, first.cookie, "/plan-items", {
      body: JSON.stringify({
        category: "general",
        localDate: "2026-08-11",
        title: "Ofis arası esneme",
      }),
      method: "POST",
    });
    const item = planItemResponseSchema.parse(await createResponse.json()).data;

    const invalidMoveResponse = await apiRequest(
      instance,
      first.cookie,
      `/plan-items/${item.id}/move`,
      {
        body: JSON.stringify({ localDate: "2026-08-17" }),
        method: "PATCH",
      },
    );
    expect(invalidMoveResponse.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await invalidMoveResponse.json()).error.code).toBe(
      "PLAN_DATE_OUT_OF_WEEK",
    );

    const todayResponse = await apiRequest(instance, first.cookie, "/today?date=2026-08-11");
    const today = todayViewResponseSchema.parse(await todayResponse.json()).data;
    expect(today.timezone).toBe("Europe/Istanbul");
    expect(today.planItems.map((planItem) => planItem.id)).toEqual([item.id]);

    const otherUserRead = await apiRequest(instance, second.cookie, "/weeks/2026-08-10");
    expect(weekResponseSchema.parse(await otherUserRead.json()).data.summary.totalCount).toBe(0);

    const otherUserDelete = await apiRequest(instance, second.cookie, `/plan-items/${item.id}`, {
      method: "DELETE",
    });
    expect(otherUserDelete.status).toBe(404);
  });

  it("rejects non-Monday week reads", async () => {
    const instance = await api();
    const { cookie } = await createTestUser(instance, { email: "week-start@ohhike.local" });

    const response = await apiRequest(instance, cookie, "/weeks/2026-08-11");
    expect(response.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await response.json()).error.code).toBe(
      "PLAN_INVALID_WEEK_START",
    );
  });
});
