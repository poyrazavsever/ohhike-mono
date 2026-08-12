import { userPreferencesSchema } from "@ohhike/contracts";
import type { z } from "zod";

export const settingsFormSchema = userPreferencesSchema;
export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export function getSupportedTimezones(currentTimezone: string) {
  const supported =
    typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  return Array.from(new Set(["UTC", currentTimezone, ...supported])).sort((left, right) =>
    left.localeCompare(right),
  );
}
