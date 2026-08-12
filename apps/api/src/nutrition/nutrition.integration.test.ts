import {
  apiErrorResponseSchema,
  foodCatalogResponseSchema,
  meResponseSchema,
  nutritionDayResponseSchema,
  nutritionEntryResponseSchema,
  nutritionMealListResponseSchema,
  nutritionMealResponseSchema,
  todayViewResponseSchema,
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

  return fetch(`${instance.baseUrl}/api/v1${path}`, { ...init, headers });
}

describe("nutrition HTTP API", () => {
  it("searches the real catalog and saves a calorie-calculated meal atomically", async () => {
    const instance = await api();
    const first = await createTestUser(instance, { email: "meal-one@ohhike.local" });
    const second = await createTestUser(instance, { email: "meal-two@ohhike.local" });

    const foodsResponse = await apiRequest(
      instance,
      first.cookie,
      "/foods?query=pirin%C3%A7&limit=6",
    );
    expect(foodsResponse.status).toBe(200);
    const foods = foodCatalogResponseSchema.parse(await foodsResponse.json()).data.items;
    expect(foods.length).toBeGreaterThan(0);
    expect(foods[0]?.name.toLocaleLowerCase("tr-TR")).toContain("pirinç");
    expect(
      instance.database.sqlite
        .prepare("SELECT value FROM system_metadata WHERE key = 'food_catalog_source_version'")
        .get(),
    ).toEqual({ value: "2" });

    instance.database.sqlite
      .prepare("UPDATE system_metadata SET value = '1' WHERE key = 'food_catalog_source_version'")
      .run();
    instance.database.sqlite
      .prepare("UPDATE food_catalog SET name = 'Poached egg' WHERE english_name = 'Poached egg'")
      .run();
    const refreshedFoodsResponse = await apiRequest(
      instance,
      first.cookie,
      "/foods?query=po%C5%9Fe&limit=6",
    );
    const refreshedFoods = foodCatalogResponseSchema.parse(
      await refreshedFoodsResponse.json(),
    ).data.items;
    expect(refreshedFoods.some((item) => item.name === "Poşe yumurta")).toBe(true);

    const food = foods[0]!;
    const createResponse = await apiRequest(instance, first.cookie, "/nutrition-meals", {
      body: JSON.stringify({
        items: [{ foodId: food.id, grams: 150 }],
        localDate: "2026-08-12",
        name: "Öğle yemeği",
      }),
      method: "POST",
    });
    expect(createResponse.status).toBe(201);
    const meal = nutritionMealResponseSchema.parse(await createResponse.json()).data;
    expect(meal).toMatchObject({
      itemCount: 1,
      localDate: "2026-08-12",
      name: "Öğle yemeği",
      totalCalories: Math.round((food.kcalPer100g * 150) / 100),
      totalGrams: 150,
    });
    expect(meal.items[0]).toMatchObject({ foodId: food.id, grams: 150 });

    const listResponse = await apiRequest(
      instance,
      first.cookie,
      "/nutrition-meals?from=2026-08-01&to=2026-08-31",
    );
    expect(nutritionMealListResponseSchema.parse(await listResponse.json()).data.items).toEqual([
      meal,
    ]);

    const otherUserDelete = await apiRequest(
      instance,
      second.cookie,
      `/nutrition-meals/${meal.id}`,
      { method: "DELETE" },
    );
    expect(otherUserDelete.status).toBe(404);

    const deleteResponse = await apiRequest(instance, first.cookie, `/nutrition-meals/${meal.id}`, {
      method: "DELETE",
    });
    expect(deleteResponse.status).toBe(204);
  });

  it("creates, lists, updates and deletes note-only and calorie-only entries", async () => {
    const instance = await api();
    const { cookie } = await createTestUser(instance, { email: "nutrition-crud@ohhike.local" });

    const emptyResponse = await apiRequest(instance, cookie, "/nutrition-entries?date=2026-08-11");
    expect(nutritionDayResponseSchema.parse(await emptyResponse.json()).data.summary).toEqual({
      entriesWithCalories: 0,
      entriesWithoutCalories: 0,
      entryCount: 0,
      hasIncompleteCalories: false,
      knownCaloriesTotal: null,
    });

    const noteOnlyResponse = await apiRequest(instance, cookie, "/nutrition-entries", {
      body: JSON.stringify({
        localDate: "2026-08-11",
        mealType: "lunch",
        note: "Mercimek çorbası ve salata",
      }),
      method: "POST",
    });
    expect(noteOnlyResponse.status).toBe(201);
    const noteOnly = nutritionEntryResponseSchema.parse(await noteOnlyResponse.json()).data;
    expect(noteOnly.calories).toBeNull();

    const calorieOnlyResponse = await apiRequest(instance, cookie, "/nutrition-entries", {
      body: JSON.stringify({ calories: 0, localDate: "2026-08-11" }),
      method: "POST",
    });
    const calorieOnly = nutritionEntryResponseSchema.parse(await calorieOnlyResponse.json()).data;
    expect(calorieOnly).toMatchObject({ calories: 0, note: null });

    const updateResponse = await apiRequest(instance, cookie, `/nutrition-entries/${noteOnly.id}`, {
      body: JSON.stringify({ calories: 420, mealType: "dinner", note: "Sebzeli makarna" }),
      method: "PATCH",
    });
    expect(nutritionEntryResponseSchema.parse(await updateResponse.json()).data).toMatchObject({
      calories: 420,
      mealType: "dinner",
      note: "Sebzeli makarna",
    });

    const dayResponse = await apiRequest(instance, cookie, "/nutrition-entries?date=2026-08-11");
    const day = nutritionDayResponseSchema.parse(await dayResponse.json()).data;
    expect(day.items).toHaveLength(2);
    expect(day.summary).toEqual({
      entriesWithCalories: 2,
      entriesWithoutCalories: 0,
      entryCount: 2,
      hasIncompleteCalories: false,
      knownCaloriesTotal: 420,
    });

    const deleteResponse = await apiRequest(
      instance,
      cookie,
      `/nutrition-entries/${calorieOnly.id}`,
      { method: "DELETE" },
    );
    expect(deleteResponse.status).toBe(204);
  });

  it("keeps missing calories explicit in Today v3", async () => {
    const instance = await api({ environment: { DEFAULT_TIMEZONE: "Europe/Istanbul" } });
    const { cookie } = await createTestUser(instance, { email: "nutrition-today@ohhike.local" });

    await apiRequest(instance, cookie, "/nutrition-entries", {
      body: JSON.stringify({ localDate: "2026-08-11", note: "Kahvaltı" }),
      method: "POST",
    });
    await apiRequest(instance, cookie, "/nutrition-entries", {
      body: JSON.stringify({ calories: 650, localDate: "2026-08-11", note: "Akşam yemeği" }),
      method: "POST",
    });

    const todayResponse = await apiRequest(instance, cookie, "/today?date=2026-08-11");
    const today = todayViewResponseSchema.parse(await todayResponse.json()).data;
    expect(today.nutritionEntries).toHaveLength(2);
    expect(today.nutritionSummary).toEqual({
      entriesWithCalories: 1,
      entriesWithoutCalories: 1,
      entryCount: 2,
      hasIncompleteCalories: true,
      knownCaloriesTotal: 650,
    });
    expect(today.activities).toEqual([]);
    expect(today.planItems).toEqual([]);
  });

  it("enforces validation, database constraints and ownership", async () => {
    const instance = await api();
    const first = await createTestUser(instance, { email: "nutrition-one@ohhike.local" });
    const second = await createTestUser(instance, { email: "nutrition-two@ohhike.local" });
    const meResponse = await apiRequest(instance, first.cookie, "/me");
    const firstUser = meResponseSchema.parse(await meResponse.json()).data.user;

    const invalidResponse = await apiRequest(instance, first.cookie, "/nutrition-entries", {
      body: JSON.stringify({ localDate: "2026-08-11" }),
      method: "POST",
    });
    expect(invalidResponse.status).toBe(400);
    expect(apiErrorResponseSchema.parse(await invalidResponse.json()).error.fieldErrors).toEqual(
      expect.objectContaining({ note: "Not veya kalori bilgilerinden en az birini girin." }),
    );

    expect(() =>
      instance.database.sqlite
        .prepare("insert into nutrition_entries (id, user_id, local_date) values (?, ?, ?)")
        .run("invalid-content", firstUser.id, "2026-08-11"),
    ).toThrow();

    const createResponse = await apiRequest(instance, first.cookie, "/nutrition-entries", {
      body: JSON.stringify({ calories: 500, localDate: "2026-08-11" }),
      method: "POST",
    });
    const created = nutritionEntryResponseSchema.parse(await createResponse.json()).data;

    const invalidUpdate = await apiRequest(
      instance,
      first.cookie,
      `/nutrition-entries/${created.id}`,
      { body: JSON.stringify({ calories: null }), method: "PATCH" },
    );
    expect(invalidUpdate.status).toBe(400);

    const otherUserRead = await apiRequest(
      instance,
      second.cookie,
      `/nutrition-entries/${created.id}`,
    );
    expect(otherUserRead.status).toBe(404);

    const otherUserDelete = await apiRequest(
      instance,
      second.cookie,
      `/nutrition-entries/${created.id}`,
      { method: "DELETE" },
    );
    expect(otherUserDelete.status).toBe(404);
  });
});
