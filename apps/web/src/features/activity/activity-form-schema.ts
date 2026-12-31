import {
  createActivityRequestSchema,
  type Activity,
  type CreateActivityRequest,
} from "@ohhike/contracts";
import { z } from "zod";

import { formatDateTimeLocalInput, zonedDateTimeLocalToIso } from "@/shared/datetime/timezone";

export const activityFormSchema = z
  .object({
    customKind: z.string().trim().optional(),
    distanceKilometers: z.union([z.literal(""), z.coerce.number().positive().max(1000)]),
    durationMinutes: z.coerce.number().int().positive().max(1440),
    kind: z.enum(["walk", "run", "fitness", "football", "basketball", "custom"]),
    note: z.string().trim().max(1000).optional(),
    startedAtLocal: z.string().min(1, "Başlangıç zamanı zorunlu."),
  })
  .superRefine((value, context) => {
    if (value.kind === "custom" && !value.customKind) {
      context.addIssue({
        code: "custom",
        message: "Serbest aktivite için ad girin.",
        path: ["customKind"],
      });
    }
  });

export type ActivityFormValues = z.infer<typeof activityFormSchema>;
export type ActivityFormInputValues = z.input<typeof activityFormSchema>;

export function getDefaultActivityFormValues(timeZone: string): ActivityFormValues {
  return {
    customKind: "",
    distanceKilometers: "",
    durationMinutes: 30,
    kind: "walk",
    note: "",
    startedAtLocal: formatDateTimeLocalInput(new Date(), timeZone),
  };
}

export function activityToFormValues(activity: Activity, timeZone: string): ActivityFormValues {
  return {
    customKind: activity.customKind ?? "",
    distanceKilometers:
      activity.distanceMeters === null ? "" : Number((activity.distanceMeters / 1000).toFixed(2)),
    durationMinutes: Math.max(1, Math.round(activity.durationSeconds / 60)),
    kind: activity.kind,
    note: activity.note ?? "",
    startedAtLocal: formatDateTimeLocalInput(activity.startedAt, timeZone),
  };
}

export function formValuesToActivityRequest(
  values: ActivityFormValues,
  timeZone: string,
): CreateActivityRequest {
  const request = {
    customKind: values.kind === "custom" ? values.customKind?.trim() : null,
    distanceMeters:
      values.distanceKilometers === ""
        ? null
        : Math.round(Number(values.distanceKilometers) * 1000),
    durationSeconds: Number(values.durationMinutes) * 60,
    kind: values.kind,
    note: values.note?.trim() || null,
    startedAt: zonedDateTimeLocalToIso(values.startedAtLocal, timeZone),
  };

  return createActivityRequestSchema.parse(request);
}
