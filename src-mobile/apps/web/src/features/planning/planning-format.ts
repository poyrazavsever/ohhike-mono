import type { PlanItemCategory } from "@ohhike/contracts";

export const planItemCategoryLabels: Record<PlanItemCategory, string> = {
  activity: "Spor",
  general: "Genel",
  nutrition: "Beslenme",
};

export function formatLocalDateLabel(localDate: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(`${localDate}T00:00:00.000Z`));
}

export function formatWeekdayLabel(localDate: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    weekday: "long",
  }).format(new Date(`${localDate}T00:00:00.000Z`));
}

export function formatMonthDayLabel(localDate: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${localDate}T00:00:00.000Z`));
}
