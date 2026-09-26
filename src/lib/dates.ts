/** Business dates are calendar days in Kerala, stored as "YYYY-MM-DD". */
const TIME_ZONE = "Asia/Kolkata";

export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

const dayFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const shortDayFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** "26 Sept 2026" */
export function formatDay(iso: string) {
  return isIsoDate(iso) ? dayFormat.format(new Date(`${iso}T00:00:00Z`)) : iso;
}

/** "26 Sept – 28 Sept 2026", or a single day. */
export function formatRange(start: string, end: string) {
  if (start === end) return formatDay(start);
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${sameYear ? shortDayFormat.format(new Date(`${start}T00:00:00Z`)) : formatDay(start)} – ${formatDay(end)}`;
}

/** SQLite "YYYY-MM-DD HH:MM:SS" (UTC) → "26 Sept 2026, 4:05 pm" in Kerala time. */
export function formatTimestamp(value: string) {
  const d = new Date(`${value.replace(" ", "T")}Z`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-IN", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
