import {
  createPlanItemRequestSchema,
  type CreatePlanItemRequest,
  type PlanItem,
} from "@ohhike/contracts";
import { z } from "zod";

export const planItemFormSchema = z.object({
  category: z.enum(["activity", "nutrition", "general"]),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Gün seçin."),
  target: z.string().trim().max(500).optional(),
  title: z.string().trim().min(1, "Başlık zorunlu.").max(120),
});

export type PlanItemFormValues = z.infer<typeof planItemFormSchema>;

export function getDefaultPlanItemFormValues(localDate: string): PlanItemFormValues {
  return {
    category: "activity",
    localDate,
    target: "",
    title: "",
  };
}

export function planItemToFormValues(item: PlanItem): PlanItemFormValues {
  return {
    category: item.category,
    localDate: item.localDate,
    target: item.target ?? "",
    title: item.title,
  };
}

export function formValuesToPlanItemRequest(values: PlanItemFormValues): CreatePlanItemRequest {
  return createPlanItemRequestSchema.parse({
    category: values.category,
    localDate: values.localDate,
    target: values.target?.trim() || null,
    title: values.title.trim(),
  });
}
