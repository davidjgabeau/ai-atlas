const zoned = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function day(value: string | Date) {
  if (typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value))
    return value;
  const d = new Date(value);
  return Number.isFinite(+d) ? zoned.format(d) : "";
}
export function shift(d: string, days: number) {
  return new Date(Date.parse(d) + days * 86400000).toISOString().slice(0, 10);
}
export function monday(today: string) {
  return shift(today, -((new Date(today).getUTCDay() + 6) % 7));
}
export function label(d: string, year = false) {
  return d
    ? new Date(day(d) + "T12:00:00Z").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: year ? "numeric" : undefined,
        timeZone: "UTC",
      })
    : "Undated";
}
export function inWeek(value: string, start: string, today: string) {
  const date = day(value);
  return date >= start && date <= today && date < shift(start, 7);
}
