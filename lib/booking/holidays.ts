// ============================================================================
// lib/booking/holidays.ts
// Days with no booking slots (design QA 13): Ontario's statutory holidays
// under the Employment Standards Act, plus any date the owner adds.
//   New Year's Day · Family Day (3rd Mon Feb) · Good Friday · Victoria Day
//   (Mon before 25 May) · Canada Day · Labour Day (1st Mon Sep) ·
//   Thanksgiving (2nd Mon Oct) · Christmas Day · Boxing Day
// When one falls on a weekend the next free weekday is closed too (the day
// most offices take off). Civic Holiday (1st Mon Aug) is not statutory and
// is NOT included; add it with BOOKING_HOLIDAYS if the office closes.
// Owner controls (Cloud Run env, comma-separated YYYY-MM-DD):
//   BOOKING_HOLIDAYS      extra closed dates (vacations, Civic Holiday)
//   BOOKING_HOLIDAYS_OPEN statutory dates to keep open after all
// Computed, so it never runs out at the end of a year.
// ============================================================================
import { addDays, weekdayOf } from './time';

const key = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** The n-th given weekday (0 = Sunday) of a month. */
function nthWeekday(y: number, m: number, weekday: number, n: number): string {
  let k = key(y, m, 1);
  while (weekdayOf(k) !== weekday) k = addDays(k, 1);
  return addDays(k, 7 * (n - 1));
}

/** Western Easter Sunday (anonymous Gregorian algorithm). */
function easter(y: number): string {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return key(y, month, day);
}

/** Ontario statutory holidays of a year, with weekday substitutes for those on a weekend. */
export function ontarioHolidays(y: number): string[] {
  let victoria = key(y, 5, 24);
  while (weekdayOf(victoria) !== 1) victoria = addDays(victoria, -1);
  const days = [
    key(y, 1, 1),
    nthWeekday(y, 2, 1, 3),
    addDays(easter(y), -2),
    victoria,
    key(y, 7, 1),
    nthWeekday(y, 9, 1, 1),
    nthWeekday(y, 10, 1, 2),
    key(y, 12, 25),
    key(y, 12, 26),
  ];
  const out = new Set(days);
  for (const d of days) {
    const wd = weekdayOf(d);
    if (wd !== 0 && wd !== 6) continue;
    let sub = addDays(d, 1);
    while (weekdayOf(sub) === 0 || weekdayOf(sub) === 6 || out.has(sub)) sub = addDays(sub, 1);
    out.add(sub);
  }
  return [...out].sort();
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const list = (v: string | undefined) => (v ?? '').split(',').map((s) => s.trim()).filter((s) => DATE_RE.test(s));

/** Closed dates (YYYY-MM-DD, in the rules' zone) for this year and next, with the owner's changes. */
export function closedDates(now: Date, env: Record<string, string | undefined> = process.env): string[] {
  const y = now.getUTCFullYear();
  const open = new Set(list(env.BOOKING_HOLIDAYS_OPEN));
  const all = new Set([...ontarioHolidays(y), ...ontarioHolidays(y + 1), ...list(env.BOOKING_HOLIDAYS)]);
  return [...all].filter((d) => !open.has(d)).sort();
}

/** Only the dates BOOKING_HOLIDAYS closes by hand (curated days ignore statutory holidays). */
export function extraClosedDates(env: Record<string, string | undefined> = process.env): string[] {
  return [...new Set(list(env.BOOKING_HOLIDAYS))].sort();
}
