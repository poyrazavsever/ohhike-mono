import {
  activityResponseSchema,
  createActivityRequestSchema,
  todayViewResponseSchema,
  updateActivityRequestSchema,
  type Activity,
  type CreateActivityRequest,
  type TodayView,
  type UpdateActivityRequest,
} from "@ohhike/contracts";
import { randomUUID } from "node:crypto";

import { HttpError } from "../http/errors.js";
import type { ActivityRepository, ActivityRow } from "./repository.js";
import { getUtcRangeForLocalDate } from "./timezone.js";

function toInstant(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, "ACTIVITY_INVALID_TIME", "Aktivite zamanı geçersiz.");
  }
  return date;
}

function normalizeCreateInput(input: CreateActivityRequest) {
  const parsed = createActivityRequestSchema.parse(input);

  return {
    customKind: parsed.kind === "custom" ? (parsed.customKind ?? null) : null,
    distanceMeters: parsed.distanceMeters ?? null,
    durationSeconds: parsed.durationSeconds,
    kind: parsed.kind,
    note: parsed.note || null,
    startedAt: toInstant(parsed.startedAt),
  };
}

function toActivity(row: ActivityRow): Activity {
  return activityResponseSchema.parse({
    data: {
      createdAt: row.createdAt.toISOString(),
      customKind: row.customKind,
      distanceMeters: row.distanceMeters,
      durationSeconds: row.durationSeconds,
      id: row.id,
      kind: row.kind,
      note: row.note,
      startedAt: row.startedAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    },
  }).data;
}

function mergeForUpdate(existing: Activity, patch: UpdateActivityRequest): CreateActivityRequest {
  const kind = patch.kind ?? existing.kind;

  return {
    customKind:
      kind === "custom"
        ? patch.customKind === undefined
          ? existing.customKind
          : patch.customKind
        : null,
    distanceMeters:
      patch.distanceMeters === undefined ? existing.distanceMeters : patch.distanceMeters,
    durationSeconds: patch.durationSeconds ?? existing.durationSeconds,
    kind,
    note: patch.note === undefined ? existing.note : patch.note,
    startedAt: patch.startedAt ?? existing.startedAt,
  };
}

function assertRange(from: Date, to: Date) {
  const durationMs = to.getTime() - from.getTime();
  if (durationMs <= 0) {
    throw new HttpError(400, "ACTIVITY_INVALID_RANGE", "Bitiş zamanı başlangıçtan sonra olmalı.");
  }

  if (durationMs > 366 * 24 * 60 * 60 * 1000) {
    throw new HttpError(
      400,
      "ACTIVITY_RANGE_TOO_LARGE",
      "En fazla 366 günlük aralık sorgulanabilir.",
    );
  }
}

export function createActivityService(repository: ActivityRepository) {
  return {
    async create(userId: string, input: CreateActivityRequest) {
      const normalized = normalizeCreateInput(input);
      const row = await repository.create({
        ...normalized,
        id: randomUUID(),
        userId,
      });

      return toActivity(row);
    },

    async delete(userId: string, activityId: string) {
      const deleted = await repository.delete(userId, activityId);
      if (!deleted) {
        throw new HttpError(404, "ACTIVITY_NOT_FOUND", "Aktivite bulunamadı.");
      }
    },

    async get(userId: string, activityId: string) {
      const row = await repository.getById(userId, activityId);
      if (!row) throw new HttpError(404, "ACTIVITY_NOT_FOUND", "Aktivite bulunamadı.");
      return toActivity(row);
    },

    async list(userId: string, fromValue: string, toValue: string) {
      const from = toInstant(fromValue);
      const to = toInstant(toValue);
      assertRange(from, to);

      const rows = await repository.listByRange(userId, from, to);
      return rows.map(toActivity);
    },

    async today(userId: string, date: string, timezone: string): Promise<TodayView> {
      const range = getUtcRangeForLocalDate(date, timezone);
      const rows = await repository.listByRange(userId, range.from, range.to);
      const activities = rows.map(toActivity);

      return todayViewResponseSchema.parse({
        data: {
          activities,
          date,
          nutritionEntries: [],
          nutritionSummary: {
            entriesWithCalories: 0,
            entriesWithoutCalories: 0,
            entryCount: 0,
            hasIncompleteCalories: false,
            knownCaloriesTotal: null,
          },
          planItems: [],
          summary: {
            activityCount: activities.length,
            totalDistanceMeters: activities.reduce(
              (total, activity) => total + (activity.distanceMeters ?? 0),
              0,
            ),
            totalDurationSeconds: activities.reduce(
              (total, activity) => total + activity.durationSeconds,
              0,
            ),
          },
          timezone,
        },
      }).data;
    },

    async update(userId: string, activityId: string, input: UpdateActivityRequest) {
      const parsedPatch = updateActivityRequestSchema.parse(input);
      const existing = await this.get(userId, activityId);
      const normalized = normalizeCreateInput(mergeForUpdate(existing, parsedPatch));
      const row = await repository.update(userId, activityId, normalized);

      if (!row) throw new HttpError(404, "ACTIVITY_NOT_FOUND", "Aktivite bulunamadı.");
      return toActivity(row);
    },
  };
}

export type ActivityService = ReturnType<typeof createActivityService>;
