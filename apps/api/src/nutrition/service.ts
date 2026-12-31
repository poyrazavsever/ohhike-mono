import {
  createNutritionEntryRequestSchema,
  nutritionEntryResponseSchema,
  nutritionSummarySchema,
  updateNutritionEntryRequestSchema,
  type CreateNutritionEntryRequest,
  type NutritionEntry,
  type NutritionSummary,
  type UpdateNutritionEntryRequest,
} from "@ohhike/contracts";
import { randomUUID } from "node:crypto";

import { HttpError } from "../http/errors.js";
import type { NutritionEntryRow, NutritionRepository } from "./repository.js";

function normalizeInput(input: CreateNutritionEntryRequest) {
  const parsed = createNutritionEntryRequestSchema.parse(input);

  return {
    calories: parsed.calories ?? null,
    localDate: parsed.localDate,
    mealType: parsed.mealType ?? null,
    note: parsed.note?.trim() || null,
  };
}

function toNutritionEntry(row: NutritionEntryRow): NutritionEntry {
  return nutritionEntryResponseSchema.parse({
    data: {
      calories: row.calories,
      id: row.id,
      localDate: row.localDate,
      mealType: row.mealType,
      note: row.note,
      recordedAt: row.recordedAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    },
  }).data;
}

function mergeForUpdate(
  existing: NutritionEntry,
  patch: UpdateNutritionEntryRequest,
): CreateNutritionEntryRequest {
  return {
    calories: patch.calories === undefined ? existing.calories : patch.calories,
    localDate: patch.localDate ?? existing.localDate,
    mealType: patch.mealType === undefined ? existing.mealType : patch.mealType,
    note: patch.note === undefined ? existing.note : patch.note,
  };
}

export function summarizeNutrition(entries: NutritionEntry[]): NutritionSummary {
  const entriesWithCalories = entries.filter((entry) => entry.calories !== null);
  const entriesWithoutCalories = entries.length - entriesWithCalories.length;

  return nutritionSummarySchema.parse({
    entriesWithCalories: entriesWithCalories.length,
    entriesWithoutCalories,
    entryCount: entries.length,
    hasIncompleteCalories: entriesWithoutCalories > 0,
    knownCaloriesTotal:
      entriesWithCalories.length === 0
        ? null
        : entriesWithCalories.reduce((total, entry) => total + (entry.calories ?? 0), 0),
  });
}

export function createNutritionService(repository: NutritionRepository) {
  return {
    async create(userId: string, input: CreateNutritionEntryRequest) {
      const row = await repository.create({
        ...normalizeInput(input),
        id: randomUUID(),
        userId,
      });

      return toNutritionEntry(row);
    },

    async delete(userId: string, entryId: string) {
      const deleted = await repository.delete(userId, entryId);
      if (!deleted) {
        throw new HttpError(404, "NUTRITION_ENTRY_NOT_FOUND", "Beslenme kaydı bulunamadı.");
      }
    },

    async get(userId: string, entryId: string) {
      const row = await repository.getById(userId, entryId);
      if (!row) {
        throw new HttpError(404, "NUTRITION_ENTRY_NOT_FOUND", "Beslenme kaydı bulunamadı.");
      }
      return toNutritionEntry(row);
    },

    async listDay(userId: string, localDate: string) {
      const rows = await repository.listByDate(userId, localDate);
      const items = rows.map(toNutritionEntry);

      return {
        date: localDate,
        items,
        summary: summarizeNutrition(items),
      };
    },

    async update(userId: string, entryId: string, input: UpdateNutritionEntryRequest) {
      const parsedPatch = updateNutritionEntryRequestSchema.parse(input);
      const existing = await this.get(userId, entryId);
      const normalized = normalizeInput(mergeForUpdate(existing, parsedPatch));
      const row = await repository.update(userId, entryId, normalized);

      if (!row) {
        throw new HttpError(404, "NUTRITION_ENTRY_NOT_FOUND", "Beslenme kaydı bulunamadı.");
      }
      return toNutritionEntry(row);
    },
  };
}

export type NutritionService = ReturnType<typeof createNutritionService>;
