function formatInTimeZone(date: Date, timeZone: string) {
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

function localTimeAsUtcMs(parts: ReturnType<typeof formatInTimeZone>) {
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

function zonedLocalMidnightToUtc(localDate: string, timeZone: string) {
  const [year, month, day] = localDate.split("-").map(Number) as [number, number, number];
  let utcMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0);

  for (let iteration = 0; iteration < 4; iteration += 1) {
    const rendered = formatInTimeZone(new Date(utcMs), timeZone);
    const renderedAsUtc = localTimeAsUtcMs(rendered);
    const targetAsUtc = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
    const offset = renderedAsUtc - utcMs;
    const nextUtcMs = targetAsUtc - offset;
    if (Math.abs(nextUtcMs - utcMs) < 1000) return new Date(nextUtcMs);
    utcMs = nextUtcMs;
  }

  return new Date(utcMs);
}

export function getUtcRangeForLocalDate(localDate: string, timeZone: string) {
  const [year, month, day] = localDate.split("-").map(Number) as [number, number, number];
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1, 0, 0, 0, 0))
    .toISOString()
    .slice(0, 10);

  return {
    from: zonedLocalMidnightToUtc(localDate, timeZone),
    to: zonedLocalMidnightToUtc(nextDate, timeZone),
  };
}
