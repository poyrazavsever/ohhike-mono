import { foodCatalogResponseSchema, type FoodCatalogItem } from "@ohhike/contracts";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { DatabaseResources } from "../db/client.js";

interface CatalogSourceItem {
  emoji: string;
  english_name: string;
  glucides_per_100g?: number;
  kcal_per_100g: number;
  lipides_per_100g?: number;
  name: string;
  proteines_per_100g?: number;
  type: "liquid" | "solid" | "unit";
  weight_per_unit: number;
}

const catalogPath = fileURLToPath(
  new URL("../../catalog/open-food-calories.tr.json", import.meta.url),
);
const CATALOG_SOURCE_VERSION = "2";
const CATALOG_SOURCE_VERSION_KEY = "food_catalog_source_version";
let sourceCache: CatalogSourceItem[] | undefined;

function readCatalogSource() {
  sourceCache ??= JSON.parse(readFileSync(catalogPath, "utf8")) as CatalogSourceItem[];
  return sourceCache;
}

function toFtsQuery(query: string) {
  const tokens = query.match(/[\p{L}\p{N}]+/gu) ?? [];
  return tokens.map((token) => `"${token.replaceAll('"', '""')}"*`).join(" AND ");
}

interface FoodCatalogRow {
  emoji: string;
  englishName: string;
  id: number;
  kcalPer100g: number;
  name: string;
  type: "liquid" | "solid" | "unit";
  weightPerUnit: number;
}

function toCatalogItem(row: FoodCatalogRow): FoodCatalogItem {
  return {
    emoji: row.emoji,
    englishName: row.englishName,
    id: row.id,
    kcalPer100g: row.kcalPer100g,
    name: row.name,
    type: row.type,
    weightPerUnit: row.weightPerUnit,
  };
}

export function createFoodCatalogRepository(database: DatabaseResources) {
  function ensureSeeded() {
    const row = database.sqlite.prepare("SELECT count(*) AS count FROM food_catalog").get() as {
      count: number;
    };
    const versionRow = database.sqlite
      .prepare("SELECT value FROM system_metadata WHERE key = ?")
      .get(CATALOG_SOURCE_VERSION_KEY) as { value: string } | undefined;
    const source = readCatalogSource();
    if (row.count === source.length && versionRow?.value === CATALOG_SOURCE_VERSION) return;

    const upsert = database.sqlite.prepare(`
      INSERT INTO food_catalog (
        id, name, english_name, kcal_per_100g, emoji, type, weight_per_unit,
        proteins_per_100g, fats_per_100g, carbohydrates_per_100g
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        english_name = excluded.english_name,
        kcal_per_100g = excluded.kcal_per_100g,
        emoji = excluded.emoji,
        type = excluded.type,
        weight_per_unit = excluded.weight_per_unit,
        proteins_per_100g = excluded.proteins_per_100g,
        fats_per_100g = excluded.fats_per_100g,
        carbohydrates_per_100g = excluded.carbohydrates_per_100g
    `);
    const sync = database.sqlite.transaction((items: CatalogSourceItem[]) => {
      items.forEach((item, index) => {
        upsert.run(
          index + 1,
          item.name,
          item.english_name,
          item.kcal_per_100g,
          item.emoji,
          item.type,
          item.weight_per_unit,
          item.proteines_per_100g ?? null,
          item.lipides_per_100g ?? null,
          item.glucides_per_100g ?? null,
        );
      });
      database.sqlite
        .prepare(
          `INSERT INTO system_metadata (key, value, updated_at)
           VALUES (?, ?, CURRENT_TIMESTAMP)
           ON CONFLICT(key) DO UPDATE SET
             value = excluded.value,
             updated_at = CURRENT_TIMESTAMP`,
        )
        .run(CATALOG_SOURCE_VERSION_KEY, CATALOG_SOURCE_VERSION);
    });

    sync(source);
  }

  return {
    ensureSeeded,

    getByIds(ids: number[]) {
      ensureSeeded();
      if (ids.length === 0) return [];
      const placeholders = ids.map(() => "?").join(", ");
      return database.sqlite
        .prepare(
          `SELECT id, name, english_name AS englishName, kcal_per_100g AS kcalPer100g,
                  emoji, type, weight_per_unit AS weightPerUnit
           FROM food_catalog WHERE id IN (${placeholders})`,
        )
        .all(...ids) as FoodCatalogRow[];
    },

    search(query: string, limit: number) {
      ensureSeeded();
      const ftsQuery = toFtsQuery(query);
      const rows = ftsQuery
        ? (database.sqlite
            .prepare(
              `SELECT food.id, food.name, food.english_name AS englishName,
                      food.kcal_per_100g AS kcalPer100g, food.emoji, food.type,
                      food.weight_per_unit AS weightPerUnit
               FROM food_catalog_fts
               JOIN food_catalog AS food ON food.id = food_catalog_fts.rowid
               WHERE food_catalog_fts MATCH ?
               ORDER BY bm25(food_catalog_fts), food.name
               LIMIT ?`,
            )
            .all(ftsQuery, limit + 1) as FoodCatalogRow[])
        : (database.sqlite
            .prepare(
              `SELECT id, name, english_name AS englishName, kcal_per_100g AS kcalPer100g,
                      emoji, type, weight_per_unit AS weightPerUnit
               FROM food_catalog ORDER BY name LIMIT ?`,
            )
            .all(limit + 1) as FoodCatalogRow[]);

      return foodCatalogResponseSchema.parse({
        data: {
          hasMore: rows.length > limit,
          items: rows.slice(0, limit).map(toCatalogItem),
        },
      }).data;
    },
  };
}

export type FoodCatalogRepository = ReturnType<typeof createFoodCatalogRepository>;
