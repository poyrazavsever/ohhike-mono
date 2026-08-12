import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

import { user } from "./auth-schema.js";

export * from "./auth-schema.js";

export const systemMetadata = sqliteTable("system_metadata", {
  key: text("key").primaryKey(),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
  value: text("value").notNull(),
});

export const userPreferences = sqliteTable(
  "user_preferences",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
    theme: text("theme", { enum: ["system", "light", "dark"] })
      .notNull()
      .default("system"),
    timezone: text("timezone").notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date()),
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    check("user_preferences_theme_check", sql`${table.theme} in ('system', 'light', 'dark')`),
  ],
);

export const activities = sqliteTable(
  "activities",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
    customKind: text("custom_kind"),
    distanceMeters: integer("distance_meters"),
    durationSeconds: integer("duration_seconds").notNull(),
    id: text("id").primaryKey(),
    kind: text("kind", {
      enum: ["walk", "run", "fitness", "football", "basketball", "custom"],
    }).notNull(),
    note: text("note"),
    startedAt: integer("started_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    check(
      "activities_kind_check",
      sql`${table.kind} in ('walk', 'run', 'fitness', 'football', 'basketball', 'custom')`,
    ),
    check(
      "activities_custom_kind_check",
      sql`(${table.kind} = 'custom' and ${table.customKind} is not null and length(${table.customKind}) between 2 and 60) or (${table.kind} != 'custom' and ${table.customKind} is null)`,
    ),
    check(
      "activities_duration_seconds_check",
      sql`${table.durationSeconds} > 0 and ${table.durationSeconds} <= 86400`,
    ),
    check(
      "activities_distance_meters_check",
      sql`${table.distanceMeters} is null or (${table.distanceMeters} > 0 and ${table.distanceMeters} <= 1000000)`,
    ),
    check("activities_note_check", sql`${table.note} is null or length(${table.note}) <= 1000`),
    index("activities_user_started_at_idx").on(table.userId, table.startedAt),
  ],
);

export const nutritionEntries = sqliteTable(
  "nutrition_entries",
  {
    calories: integer("calories"),
    id: text("id").primaryKey(),
    localDate: text("local_date").notNull(),
    mealType: text("meal_type", {
      enum: ["breakfast", "lunch", "dinner", "snack", "other"],
    }),
    note: text("note"),
    recordedAt: integer("recorded_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    check(
      "nutrition_entries_calories_check",
      sql`${table.calories} is null or (${table.calories} >= 0 and ${table.calories} <= 100000)`,
    ),
    check("nutrition_entries_local_date_check", sql`${table.localDate} like '____-__-__'`),
    check(
      "nutrition_entries_meal_type_check",
      sql`${table.mealType} is null or ${table.mealType} in ('breakfast', 'lunch', 'dinner', 'snack', 'other')`,
    ),
    check(
      "nutrition_entries_note_check",
      sql`${table.note} is null or length(${table.note}) between 1 and 1000`,
    ),
    check(
      "nutrition_entries_content_check",
      sql`${table.calories} is not null or ${table.note} is not null`,
    ),
    index("nutrition_entries_user_local_date_idx").on(table.userId, table.localDate),
  ],
);

export const foodCatalog = sqliteTable(
  "food_catalog",
  {
    carbohydratesPer100g: real("carbohydrates_per_100g"),
    emoji: text("emoji").notNull(),
    englishName: text("english_name").notNull(),
    fatsPer100g: real("fats_per_100g"),
    id: integer("id").primaryKey(),
    kcalPer100g: integer("kcal_per_100g").notNull(),
    name: text("name").notNull(),
    proteinsPer100g: real("proteins_per_100g"),
    type: text("type", { enum: ["solid", "liquid", "unit"] }).notNull(),
    weightPerUnit: real("weight_per_unit").notNull(),
  },
  (table) => [
    check("food_catalog_kcal_check", sql`${table.kcalPer100g} >= 0`),
    check("food_catalog_type_check", sql`${table.type} in ('solid', 'liquid', 'unit')`),
    check("food_catalog_weight_check", sql`${table.weightPerUnit} >= 0`),
    index("food_catalog_name_idx").on(table.name),
  ],
);

export const nutritionMeals = sqliteTable(
  "nutrition_meals",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
    id: text("id").primaryKey(),
    localDate: text("local_date").notNull(),
    name: text("name").notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    check("nutrition_meals_local_date_check", sql`${table.localDate} like '____-__-__'`),
    check("nutrition_meals_name_check", sql`length(${table.name}) between 1 and 80`),
    index("nutrition_meals_user_local_date_idx").on(table.userId, table.localDate),
  ],
);

export const nutritionMealItems = sqliteTable(
  "nutrition_meal_items",
  {
    calories: integer("calories").notNull(),
    emoji: text("emoji").notNull(),
    englishName: text("english_name").notNull(),
    foodId: integer("food_id")
      .notNull()
      .references(() => foodCatalog.id),
    foodName: text("food_name").notNull(),
    grams: integer("grams").notNull(),
    id: text("id").primaryKey(),
    kcalPer100g: integer("kcal_per_100g").notNull(),
    mealId: text("meal_id")
      .notNull()
      .references(() => nutritionMeals.id, { onDelete: "cascade" }),
  },
  (table) => [
    check("nutrition_meal_items_calories_check", sql`${table.calories} >= 0`),
    check("nutrition_meal_items_grams_check", sql`${table.grams} between 1 and 5000`),
    check("nutrition_meal_items_kcal_check", sql`${table.kcalPer100g} >= 0`),
    uniqueIndex("nutrition_meal_items_meal_food_uq").on(table.mealId, table.foodId),
    index("nutrition_meal_items_meal_idx").on(table.mealId),
  ],
);

export const weeklyPlans = sqliteTable(
  "weekly_plans",
  {
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
    id: text("id").primaryKey(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    weekStart: text("week_start").notNull(),
  },
  (table) => [
    check("weekly_plans_week_start_check", sql`${table.weekStart} like '____-__-__'`),
    uniqueIndex("weekly_plans_user_week_start_uq").on(table.userId, table.weekStart),
  ],
);

export const planItems = sqliteTable(
  "plan_items",
  {
    category: text("category", { enum: ["activity", "nutrition", "general"] }).notNull(),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
    id: text("id").primaryKey(),
    localDate: text("local_date").notNull(),
    position: integer("position").notNull().default(0),
    target: text("target"),
    title: text("title").notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date()),
    weeklyPlanId: text("weekly_plan_id")
      .notNull()
      .references(() => weeklyPlans.id, { onDelete: "cascade" }),
  },
  (table) => [
    check(
      "plan_items_category_check",
      sql`${table.category} in ('activity', 'nutrition', 'general')`,
    ),
    check("plan_items_local_date_check", sql`${table.localDate} like '____-__-__'`),
    check("plan_items_position_check", sql`${table.position} >= 0`),
    check("plan_items_title_check", sql`length(${table.title}) between 1 and 120`),
    check(
      "plan_items_target_check",
      sql`${table.target} is null or length(${table.target}) <= 500`,
    ),
    index("plan_items_plan_date_position_idx").on(
      table.weeklyPlanId,
      table.localDate,
      table.position,
    ),
  ],
);
