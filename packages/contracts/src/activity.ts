import { z } from "zod";

import { localDateSchema, type LocalDate } from "./date.js";
import { nutritionEntrySchema, nutritionSummarySchema } from "./nutrition.js";
import { planItemSchema } from "./planning.js";

export const activityKindSchema = z.enum([
  "walk",
  "run",
  "fitness",
  "football",
  "basketball",
  "custom",
]);

const activityInputFieldsSchema = z.object({
  customKind: z.string().trim().min(2).max(60).nullable().optional(),
  distanceMeters: z.number().int().positive().max(1_000_000).nullable().optional(),
  durationSeconds: z.number().int().positive().max(86_400),
  kind: activityKindSchema,
  note: z.string().trim().max(1_000).nullable().optional(),
  startedAt: z.iso.datetime({ offset: true }),
});

export const activityBaseInputSchema = activityInputFieldsSchema.superRefine((value, context) => {
  if (value.kind === "custom" && !value.customKind) {
    context.addIssue({
      code: "custom",
      message: "Serbest aktivite için ad girin.",
      path: ["customKind"],
    });
  }

  if (value.kind !== "custom" && value.customKind) {
    context.addIssue({
      code: "custom",
      message: "Özel ad yalnız serbest aktivite türünde kullanılabilir.",
      path: ["customKind"],
    });
  }
});

export const createActivityRequestSchema = activityBaseInputSchema;

export const updateActivityRequestSchema = activityInputFieldsSchema
  .partial()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Güncellenecek en az bir alan gönderin.",
        path: ["request"],
      });
    }

    if (value.kind && value.kind !== "custom" && value.customKind) {
      context.addIssue({
        code: "custom",
        message: "Özel ad yalnız serbest aktivite türünde kullanılabilir.",
        path: ["customKind"],
      });
    }
  });

export const activityIdParamsSchema = z.object({
  activityId: z.string().min(1),
});

export const activityRangeQuerySchema = z
  .object({
    from: z.iso.datetime({ offset: true }),
    to: z.iso.datetime({ offset: true }),
  })
  .superRefine((value, context) => {
    const from = new Date(value.from).getTime();
    const to = new Date(value.to).getTime();
    if (from >= to) {
      context.addIssue({
        code: "custom",
        message: "Bitiş zamanı başlangıçtan sonra olmalı.",
        path: ["to"],
      });
    }
  });

export const todayQuerySchema = z.object({
  date: localDateSchema,
});

export const activitySchema = z.object({
  createdAt: z.iso.datetime(),
  customKind: z.string().nullable(),
  distanceMeters: z.number().int().positive().nullable(),
  durationSeconds: z.number().int().positive(),
  id: z.string().min(1),
  kind: activityKindSchema,
  note: z.string().nullable(),
  startedAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const activityResponseSchema = z.object({ data: activitySchema });

export const activityListSchema = z.object({
  items: z.array(activitySchema),
});

export const activityListResponseSchema = z.object({ data: activityListSchema });

export const todaySummarySchema = z.object({
  activityCount: z.number().int().nonnegative(),
  totalDistanceMeters: z.number().int().nonnegative(),
  totalDurationSeconds: z.number().int().nonnegative(),
});

export const todayViewSchema = z.object({
  activities: z.array(activitySchema),
  date: localDateSchema,
  nutritionEntries: z.array(nutritionEntrySchema),
  nutritionSummary: nutritionSummarySchema,
  planItems: z.array(planItemSchema),
  summary: todaySummarySchema,
  timezone: z.string().min(1),
});

export const todayViewResponseSchema = z.object({ data: todayViewSchema });

export type Activity = z.infer<typeof activitySchema>;
export type ActivityKind = z.infer<typeof activityKindSchema>;
export type ActivityList = z.infer<typeof activityListSchema>;
export type ActivityListResponse = z.infer<typeof activityListResponseSchema>;
export type ActivityResponse = z.infer<typeof activityResponseSchema>;
export type ActivityRangeQuery = z.infer<typeof activityRangeQuerySchema>;
export type CreateActivityRequest = z.infer<typeof createActivityRequestSchema>;
export type { LocalDate };
export type TodayQuery = z.infer<typeof todayQuerySchema>;
export type TodaySummary = z.infer<typeof todaySummarySchema>;
export type TodayView = z.infer<typeof todayViewSchema>;
export type TodayViewResponse = z.infer<typeof todayViewResponseSchema>;
export type UpdateActivityRequest = z.infer<typeof updateActivityRequestSchema>;
