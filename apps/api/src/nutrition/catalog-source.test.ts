import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface CatalogSourceItem {
  english_name: string;
  name: string;
}

const catalogPath = fileURLToPath(
  new URL("../../catalog/open-food-calories.tr.json", import.meta.url),
);
const catalog = JSON.parse(readFileSync(catalogPath, "utf8")) as CatalogSourceItem[];

const forbiddenEnglishPreparationTerms = [
  "baked",
  "boiled",
  "breaded",
  "canned",
  "cooked",
  "country",
  "dried",
  "fried",
  "frozen",
  "grilled",
  "hard-boiled",
  "marinated",
  "poached",
  "raw",
  "roasted",
  "scrambled",
  "smoked",
  "soft-boiled",
  "stuffed",
] as const;

describe("Turkish food catalog source", () => {
  it("keeps every localized name populated and removes English preparation terms", () => {
    expect(catalog).toHaveLength(5_037);
    expect(catalog.every((item) => item.name.trim().length > 0)).toBe(true);

    const mixedNames = catalog.filter((item) =>
      forbiddenEnglishPreparationTerms.some((term) =>
        new RegExp(`(^|[^\\p{L}])${term}([^\\p{L}]|$)`, "iu").test(item.name),
      ),
    );
    expect(mixedNames).toEqual([]);
  });

  it("uses reviewed Turkish names for common egg preparations", () => {
    const names = new Map(catalog.map((item) => [item.english_name, item.name]));
    expect(names.get("Poached egg")).toBe("Poşe yumurta");
    expect(names.get("Scrambled eggs")).toBe("Çırpılmış yumurta");
    expect(names.get("Hard-boiled egg")).toBe("Katı haşlanmış yumurta");
    expect(names.get("Soft-boiled egg")).toBe("Rafadan yumurta");
    expect(names.get("Fried egg")).toBe("Sahanda yumurta");
  });
});
