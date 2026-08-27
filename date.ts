export const COMPANY_TIME_ZONE = "Asia/Kolkata";

function datePartsInTimeZone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

export function todayInCompanyTimeZone(date = new Date()) {
  const parts = datePartsInTimeZone(date, COMPANY_TIME_ZONE);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function tomorrowInCompanyTimeZone(date = new Date()) {
  const today = todayInCompanyTimeZone(date);
  const [year, month, day] = today.split("-").map(Number);
  const tomorrow = new Date(Date.UTC(year, month - 1, day + 1));
  return tomorrow.toISOString().slice(0, 10);
}

export function isRealDateOnly(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}
