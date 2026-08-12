function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
    month: "2-digit",
    second: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return {
    day: Number(values.day),
    hour: Number(values.hour === "24" ? "0" : values.hour),
    minute: Number(values.minute),
    month: Number(values.month),
    second: Number(values.second),
    year: Number(values.year),
  };
}

function partsAsUtcMs(parts: ReturnType<typeof formatParts>) {
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

export function getLocalDate(timeZone: string, date = new Date()) {
  const parts = formatParts(date, timeZone);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function addLocalDays(localDate: string, days: number) {
  const [year, month, day] = localDate.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getWeekStart(localDate: string) {
  const [year, month, day] = localDate.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  const weekDay = date.getUTCDay();
  const offset = weekDay === 0 ? -6 : 1 - weekDay;
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function getWeekDates(weekStart: string) {
  return Array.from({ length: 7 }, (_value, index) => addLocalDays(weekStart, index));
}

export function formatDateTimeLocalInput(isoValue: string | Date, timeZone: string) {
  const parts = formatParts(isoValue instanceof Date ? isoValue : new Date(isoValue), timeZone);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`;
}

export function zonedDateTimeLocalToIso(value: string, timeZone: string) {
  const [datePart, timePart] = value.split("T") as [string, string];
  const [year, month, day] = datePart.split("-").map(Number) as [number, number, number];
  const [hour, minute] = timePart.split(":").map(Number) as [number, number];
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  let utcMs = targetAsUtc;

  for (let iteration = 0; iteration < 4; iteration += 1) {
    const renderedAsUtc = partsAsUtcMs(formatParts(new Date(utcMs), timeZone));
    const offset = renderedAsUtc - utcMs;
    const nextUtcMs = targetAsUtc - offset;
    if (Math.abs(nextUtcMs - utcMs) < 1000) return new Date(nextUtcMs).toISOString();
    utcMs = nextUtcMs;
  }

  return new Date(utcMs).toISOString();
}
