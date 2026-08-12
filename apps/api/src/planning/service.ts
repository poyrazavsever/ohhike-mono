import {
  completePlanItemRequestSchema,
  createPlanItemRequestSchema,
  movePlanItemRequestSchema,
  planItemResponseSchema,
  updatePlanItemRequestSchema,
  weekResponseSchema,
  type CompletePlanItemRequest,
  type CreatePlanItemRequest,
  type MovePlanItemRequest,
  type PlanItem,
  type UpdatePlanItemRequest,
  type Week,
} from "@ohhike/contracts";
import { randomUUID } from "node:crypto";

import { HttpError } from "../http/errors.js";
import {
  assertDateInWeek,
  assertMondayWeekStart,
  buildWeekDates,
  getWeekStart,
} from "./local-date.js";
import type { PlanItemRow, PlanningRepository, WeeklyPlanRow } from "./repository.js";

function toPlanItem(row: PlanItemRow, week: WeeklyPlanRow): PlanItem {
  return planItemResponseSchema.parse({
    data: {
      category: row.category,
      completedAt: row.completedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      id: row.id,
      localDate: row.localDate,
      position: row.position,
      target: row.target,
      title: row.title,
      updatedAt: row.updatedAt.toISOString(),
      weekStart: week.weekStart,
    },
  }).data;
}

function normalizeTarget(value: string | null | undefined) {
  return value?.trim() || null;
}

export function createPlanningService(repository: PlanningRepository) {
  return {
    async complete(userId: string, planItemId: string, input: CompletePlanItemRequest) {
      const parsed = completePlanItemRequestSchema.parse(input);
      const existing = await repository.getUserItemById(userId, planItemId);
      if (!existing) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");

      const updated = await repository.updateItem(userId, planItemId, {
        completedAt: parsed.completed ? new Date() : null,
      });
      if (!updated) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");
      return toPlanItem(updated.item, updated.plan);
    },

    async create(userId: string, input: CreatePlanItemRequest) {
      const parsed = createPlanItemRequestSchema.parse(input);
      const weekStart = getWeekStart(parsed.localDate);
      const week = await repository.ensureWeek(userId, weekStart);
      assertDateInWeek(parsed.localDate, week.weekStart);
      const position = await repository.nextPosition(week.id, parsed.localDate);
      const row = await repository.createItem({
        category: parsed.category,
        id: randomUUID(),
        localDate: parsed.localDate,
        position,
        target: normalizeTarget(parsed.target),
        title: parsed.title.trim(),
        weeklyPlanId: week.id,
      });

      return toPlanItem(row, week);
    },

    async delete(userId: string, planItemId: string) {
      const deleted = await repository.deleteItem(userId, planItemId);
      if (!deleted) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");
    },

    async getWeek(userId: string, weekStart: string): Promise<Week> {
      assertMondayWeekStart(weekStart);
      const rows = await repository.listItemsForWeek(userId, weekStart);
      const week = (await repository.getWeek(userId, weekStart)) ?? {
        createdAt: new Date(0),
        id: "",
        updatedAt: new Date(0),
        userId,
        weekStart,
      };
      const items = rows.map((row) => toPlanItem(row, week));
      const days = buildWeekDates(weekStart).map((date) => ({
        date,
        items: items.filter((item) => item.localDate === date),
      }));

      return weekResponseSchema.parse({
        data: {
          days,
          summary: {
            completedCount: items.filter((item) => item.completedAt).length,
            totalCount: items.length,
          },
          weekStart,
        },
      }).data;
    },

    async listForDate(userId: string, localDate: string) {
      const rows = await repository.listItemsByLocalDate(userId, localDate);
      return rows.map((row) => toPlanItem(row.item, row.plan));
    },

    async move(userId: string, planItemId: string, input: MovePlanItemRequest) {
      const parsed = movePlanItemRequestSchema.parse(input);
      const existing = await repository.getUserItemById(userId, planItemId);
      if (!existing) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");
      assertDateInWeek(parsed.localDate, existing.plan.weekStart);
      const position = await repository.nextPosition(existing.plan.id, parsed.localDate);
      const updated = await repository.updateItem(userId, planItemId, {
        localDate: parsed.localDate,
        position,
      });

      if (!updated) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");
      return toPlanItem(updated.item, updated.plan);
    },

    async update(userId: string, planItemId: string, input: UpdatePlanItemRequest) {
      const parsed = updatePlanItemRequestSchema.parse(input);
      const existing = await repository.getUserItemById(userId, planItemId);
      if (!existing) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");

      if (parsed.localDate) assertDateInWeek(parsed.localDate, existing.plan.weekStart);
      const updated = await repository.updateItem(userId, planItemId, {
        ...(parsed.category ? { category: parsed.category } : {}),
        ...(parsed.localDate ? { localDate: parsed.localDate } : {}),
        ...(parsed.target !== undefined ? { target: normalizeTarget(parsed.target) } : {}),
        ...(parsed.title ? { title: parsed.title.trim() } : {}),
      });

      if (!updated) throw new HttpError(404, "PLAN_ITEM_NOT_FOUND", "Plan maddesi bulunamadı.");
      return toPlanItem(updated.item, updated.plan);
    },
  };
}

export type PlanningService = ReturnType<typeof createPlanningService>;
