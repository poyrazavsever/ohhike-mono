import { z } from "zod";

import { localDateSchema } from "./date.js";

export const planItemCategorySchema = z.enum(["activity", "nutrition", "general"]);

export const planItemSchema = z.object({
  category: planItemCategorySchema,
  completedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  id: z.string().min(1),
  localDate: localDateSchema,
  position: z.number().int().nonnegative(),
  target: z.string().nullable(),
  title: z.string().min(1),
  updatedAt: z.iso.datetime(),
  weekStart: localDateSchema,
});

export const weekDaySchema = z.object({
  date: localDateSchema,
  items: z.array(planItemSchema),
});

export const weekSchema = z.object({
  days: z.array(weekDaySchema).length(7),
  summary: z.object({
    completedCount: z.number().int().nonnegative(),
    totalCount: z.number().int().nonnegative(),
  }),
  weekStart: localDateSchema,
});

export const weekResponseSchema = z.object({ data: weekSchema });

export const planItemInputFieldsSchema = z.object({
  category: planItemCategorySchema,
  localDate: localDateSchema,
  target: z.string().trim().max(500).nullable().optional(),
  title: z.string().trim().min(1).max(120),
});

export const createPlanItemRequestSchema = planItemInputFieldsSchema;

export const updatePlanItemRequestSchema = planItemInputFieldsSchema
  .partial()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Güncellenecek en az bir alan gönderin.",
        path: ["request"],
      });
    }
  });

export const completePlanItemRequestSchema = z.object({
  completed: z.boolean(),
});

export const movePlanItemRequestSchema = z.object({
  localDate: localDateSchema,
});

export const weekParamsSchema = z.object({
  weekStart: localDateSchema,
});

export const planItemIdParamsSchema = z.object({
  planItemId: z.string().min(1),
});

export const planItemResponseSchema = z.object({ data: planItemSchema });

export type CompletePlanItemRequest = z.infer<typeof completePlanItemRequestSchema>;
export type CreatePlanItemRequest = z.infer<typeof createPlanItemRequestSchema>;
export type MovePlanItemRequest = z.infer<typeof movePlanItemRequestSchema>;
export type PlanItem = z.infer<typeof planItemSchema>;
export type PlanItemCategory = z.infer<typeof planItemCategorySchema>;
export type PlanItemResponse = z.infer<typeof planItemResponseSchema>;
export type UpdatePlanItemRequest = z.infer<typeof updatePlanItemRequestSchema>;
export type Week = z.infer<typeof weekSchema>;
export type WeekDay = z.infer<typeof weekDaySchema>;
export type WeekResponse = z.infer<typeof weekResponseSchema>;
