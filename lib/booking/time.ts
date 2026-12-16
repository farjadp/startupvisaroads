// ============================================================================
// lib/booking/time.ts
// Time-zone maths for our own booking calendar (spec 19-1 phase 2). Every
// conversion goes through Intl with an IANA zone, so daylight-saving changes
// are Intl's problem, not ours: there is no hand-written offset anywhere.
// Pure and client-safe (no Node imports); tested in __tests__/time.test.ts.
// ============================================================================

export type Wall = { y: number; m: number; d: number; hh: number; mm: number };

const partsFmt = new Map<string, Intl.DateTimeFormat>();
function partsFormatter(tz: string): Intl.DateTimeFormat {
  let f = partsFmt.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      weekday: 'short',
    });
    partsFmt.set(tz, f);
  }
  return f;
}

/** Is this a time zone Intl knows? (Rejects «+03:30», «Tehran», empty strings.) */
export function isValidZone(tz: unknown): tz is string {
  if (typeof tz !== 'string' || !tz || tz.length > 64 || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)*$/.test(tz)) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const WEEKDAY: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** The wall clock in a zone at an instant, plus the weekday (0 = Sunday). */
export function wallIn(at: Date | number, tz: string): Wall & { weekday: number } {
  const p = partsFormatter(tz).formatToParts(typeof at === 'number' ? new Date(at) : at);
  const get = (t: Intl.DateTimeFormatPartTypes) => p.find((x) => x.type === t)?.value ?? '0';
  return {
    y: Number(get('year')),
    m: Number(get('month')),
    d: Number(get('day')),
    hh: Number(get('hour')) % 24,
    mm: Number(get('minute')),
    weekday: WEEKDAY[get('weekday')] ?? 0,
  };
}

/** Offset of the zone from UTC at an instant, in minutes (Tehran +210, Toronto −300 or −240). */
export function offsetMinutes(at: Date | number, tz: string): number {
  const t = typeof at === 'number' ? at : at.getTime();
  const w = wallIn(t, tz);
  const asUtc = Date.UTC(w.y, w.m - 1, w.d, w.hh, w.mm);
  return Math.round((asUtc - Math.floor(t / 60_000) * 60_000) / 60_000);
}

/**
 * The instant at which a zone's wall clock shows `wall`. Returns null when
 * that wall time does not exist (the hour skipped when clocks go forward).
 * When it exists twice (clocks go back) the earlier instant is returned.
 */
export function wallToInstant(wall: Wall, tz: string): Date | null {
  const guess = Date.UTC(wall.y, wall.m - 1, wall.d, wall.hh, wall.mm);
  const candidates = new Set<number>();
  for (const probe of [guess - 36e5 * 14, guess, guess + 36e5 * 14]) {
    candidates.add(guess - offsetMinutes(probe, tz) * 60_000);
  }
  const hits = [...candidates]
    .filter((t) => {
      const w = wallIn(t, tz);
      return w.y === wall.y && w.m === wall.m && w.d === wall.d && w.hh === wall.hh && w.mm === wall.mm;
    })
    .sort((a, b) => a - b);
  return hits.length ? new Date(hits[0]) : null;
}

/** «2026-12-14»: the calendar date of an instant in a zone. */
export function dateKeyIn(at: Date | number, tz: string): string {
  const w = wallIn(at, tz);
  return `${w.y}-${String(w.m).padStart(2, '0')}-${String(w.d).padStart(2, '0')}`;
}

export function parseDateKey(key: string): { y: number; m: number; d: number } {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m, d };
}

/** Calendar arithmetic on a date key (no zone involved). */
export function addDays(key: string, n: number): string {
  const { y, m, d } = parseDateKey(key);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

/** Weekday of a date key, 0 = Sunday. */
export function weekdayOf(key: string): number {
  const { y, m, d } = parseDateKey(key);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Midday of a date key as an instant: a safe anchor for formatting a date with no time in a zone. */
export function noonOf(key: string): Date {
  const { y, m, d } = parseDateKey(key);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

// ─── Persian display ────────────────────────────────────────────────────────

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export const faDigits = (s: string | number) => String(s).replace(/[0-9]/g, (c) => FA_DIGITS[Number(c)]);

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function fmt(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const k = locale + JSON.stringify(opts);
  let f = fmtCache.get(k);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, opts);
    fmtCache.set(k, f);
  }
  return f;
}

/** «۰۹:۳۰» in the zone, 24-hour, Persian digits. */
export function faTime(at: Date | number, tz: string): string {
  const w = wallIn(at, tz);
  return faDigits(`${String(w.hh).padStart(2, '0')}:${String(w.mm).padStart(2, '0')}`);
}

/** Jalali date parts in a zone: weekday «دوشنبه», day «۲۴», month «آذر», year «۱۴۰۵». */
export function jalaliParts(at: Date | number, tz: string): { weekday: string; day: string; month: string; year: string } {
  const p = fmt('fa-IR-u-ca-persian-nu-arabext', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(
    typeof at === 'number' ? new Date(at) : at,
  );
  const get = (t: Intl.DateTimeFormatPartTypes) => faDigits(p.find((x) => x.type === t)?.value ?? '');
  return { weekday: get('weekday'), day: get('day'), month: get('month'), year: get('year') };
}

/** «دوشنبه ۲۴ آذر ۱۴۰۵». */
export function faJalaliDate(at: Date | number, tz: string, withYear = true): string {
  const j = jalaliParts(at, tz);
  return [j.weekday, j.day, j.month, withYear ? j.year : ''].filter(Boolean).join(' ');
}

/** Gregorian date in Persian words: «۱۵ دسامبر ۲۰۲۶». */
export function faGregorianDate(at: Date | number, tz: string, withYear = true): string {
  const p = fmt('fa-IR-u-ca-gregory-nu-arabext', { timeZone: tz, day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}) }).formatToParts(
    typeof at === 'number' ? new Date(at) : at,
  );
  const get = (t: Intl.DateTimeFormatPartTypes) => faDigits(p.find((x) => x.type === t)?.value ?? '');
  return [get('day'), get('month'), withYear ? get('year') : ''].filter(Boolean).join(' ');
}

// ─── English display (/en/book-meeting) ────────────────────────────────────

/** «9:30 AM» in the zone, 12-hour, Latin digits. */
export function enTime(at: Date | number, tz: string): string {
  const w = wallIn(at, tz);
  const h = w.hh % 12 || 12;
  return `${h}:${String(w.mm).padStart(2, '0')} ${w.hh < 12 ? 'AM' : 'PM'}`;
}

/** English date parts in a zone: weekday «Monday», short weekday «Mon», day «14», month «December», short month «Dec», year «2026». */
export function enParts(at: Date | number, tz: string): { weekday: string; weekdayShort: string; day: string; month: string; monthShort: string; year: string } {
  const d = typeof at === 'number' ? new Date(at) : at;
  const long = fmt('en-GB', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d);
  const short = fmt('en-GB', { timeZone: tz, weekday: 'short', month: 'short' }).formatToParts(d);
  const get = (p: Intl.DateTimeFormatPart[], t: Intl.DateTimeFormatPartTypes) => p.find((x) => x.type === t)?.value ?? '';
  return {
    weekday: get(long, 'weekday'),
    weekdayShort: get(short, 'weekday'),
    day: get(long, 'day'),
    month: get(long, 'month'),
    monthShort: get(short, 'month'),
    year: get(long, 'year'),
  };
}

/** «Monday 14 December 2026» (or without the year). */
export function enDate(at: Date | number, tz: string, withYear = true): string {
  const p = enParts(at, tz);
  return [p.weekday, p.day, p.month, withYear ? p.year : ''].filter(Boolean).join(' ');
}

/** «GMT+3:30» style offset label, Latin (it goes in a <bdi dir="ltr">). */
export function offsetLabel(at: Date | number, tz: string): string {
  const off = offsetMinutes(at, tz);
  const sign = off < 0 ? '−' : '+';
  const a = Math.abs(off);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return `GMT${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** Days laid out in weeks (Saturday-first for Persian; English passes 1 for Monday-first); null pads cells outside the window. */
export function weekRows(days: string[], weekStart = 6): (string | null)[][] {
  if (!days.length) return [];
  const col = (k: string) => (weekdayOf(k) - weekStart + 7) % 7;
  const cells: (string | null)[] = [...Array(col(days[0])).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const rows: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

/** The week (row index) holding a date key, or 0. */
export function rowOf(rows: (string | null)[][], key: string | null): number {
  if (!key) return 0;
  const i = rows.findIndex((r) => r.includes(key));
  return i < 0 ? 0 : i;
}

/**
 * The day to select after paging to another week: the first day of that
 * week with free time, else its first day. Keeps the slot list in step with
 * the visible week.
 */
export function dayForWeek(row: readonly (string | null)[], freeCount: (key: string) => number): string | null {
  const days = row.filter((k): k is string => Boolean(k));
  return days.find((k) => freeCount(k) > 0) ?? days[0] ?? null;
}
