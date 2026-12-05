const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

/** Parses YYYY-MM-DD as a calendar date (no timezone shift). */
export function parseISODate(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return { year: y, month: mo, day: d, date };
}

export function todayISO() {
  const n = new Date();
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}

export function pad(n: number, len = 2) {
  return String(n).padStart(len, "0");
}

export function toISODate(d: Date) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function isLeapYear(y: number) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function weekdayOf(isoDate: string) {
  const p = parseISODate(isoDate);
  return p ? WEEKDAYS[p.date.getUTCDay()] : "";
}

/** Whole days between two calendar dates. */
export function daysBetween(a: string, b: string) {
  const pa = parseISODate(a);
  const pb = parseISODate(b);
  if (!pa || !pb) return NaN;
  return Math.round((pb.date.getTime() - pa.date.getTime()) / 86400000);
}

/** Age in completed years at `ref`, handling 29 February birthdays. */
export function ageAt(birth: string, ref: string) {
  const b = parseISODate(birth);
  const r = parseISODate(ref);
  if (!b || !r) return NaN;
  let age = r.year - b.year;
  const before = r.month < b.month || (r.month === b.month && r.day < b.day);
  if (before) age -= 1;
  return age;
}

export function formatDateLong(iso: string) {
  const p = parseISODate(iso);
  if (!p) return iso;
  return p.date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function formatDateShort(iso: string) {
  const p = parseISODate(iso);
  if (!p) return iso;
  return p.date.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export function formatDateTime(d: Date, timeZone?: string) {
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
}

export function formatTime(d: Date, timeZone?: string) {
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone });
}

export function formatDuration(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 60) return `${h + 1} h`;
  return m ? `${h} h ${pad(m)} min` : `${h} h`;
}

export function relativeTime(date: Date, now = new Date()) {
  const diff = (date.getTime() - now.getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

/**
 * Converts a wall-clock date/time in an IANA zone to a UTC Date.
 * Iterates once on the zone offset, which is enough outside DST gaps.
 */
export function zonedToUtc(isoDate: string, time: string, timeZone: string) {
  const [h, mi] = time.split(":").map(Number);
  const p = parseISODate(isoDate);
  if (!p) return null;
  const guess = Date.UTC(p.year, p.month - 1, p.day, h || 0, mi || 0);
  const offset = tzOffsetMinutes(new Date(guess), timeZone);
  const first = guess - offset * 60000;
  const offset2 = tzOffsetMinutes(new Date(first), timeZone);
  return new Date(guess - offset2 * 60000);
}

export function tzOffsetMinutes(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - date.getTime()) / 60000);
}

export function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function formatUtcOffset(minutes: number) {
  const sign = minutes >= 0 ? "+" : "−";
  const abs = Math.abs(minutes);
  return `UTC${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}
