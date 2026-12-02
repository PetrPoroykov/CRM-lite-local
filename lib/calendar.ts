const moscowCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Moscow",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function moscowDate(now = new Date()): Date {
  const parts = moscowCalendar.formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return new Date(Date.UTC(value("year"), value("month") - 1, value("day")));
}

export function dateInputValue(value: Date): string {
  return value.toISOString().slice(0, 10);
}
