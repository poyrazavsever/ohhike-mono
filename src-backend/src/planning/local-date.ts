import { HttpError } from "../http/errors.js";

function toUtcDate(localDate: string) {
  const [year, month, day] = localDate.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
}

export function addLocalDays(localDate: string, days: number) {
  const date = toUtcDate(localDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getWeekStart(localDate: string) {
  const date = toUtcDate(localDate);
  const day = date.getUTCDay();
  const offset = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function assertMondayWeekStart(weekStart: string) {
  if (getWeekStart(weekStart) !== weekStart) {
    throw new HttpError(400, "PLAN_INVALID_WEEK_START", "Hafta başlangıcı Pazartesi olmalı.");
  }
}

export function buildWeekDates(weekStart: string) {
  assertMondayWeekStart(weekStart);
  return Array.from({ length: 7 }, (_value, index) => addLocalDays(weekStart, index));
}

export function assertDateInWeek(localDate: string, weekStart: string) {
  const dates = buildWeekDates(weekStart);
  if (!dates.includes(localDate)) {
    throw new HttpError(400, "PLAN_DATE_OUT_OF_WEEK", "Plan maddesi bu haftanın içinde olmalı.");
  }
}
