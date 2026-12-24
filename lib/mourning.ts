// ============================================================================
// lib/mourning.ts
// 17–20 Dey 1405 (7–10 January 2027), the anniversary of those killed in
// Dey 1404 (Farjad, 24 Dec 2026): no session can be booked on these days, and
// the Persian site shows a condolence note at the top of every page.
// Pure and client-safe; the days are counted on Iran's clock.
// ============================================================================

/** YYYY-MM-DD, Gregorian, of 17, 18, 19 and 20 Dey 1405. */
export const MOURNING_DAYS = ['2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10'] as const;

const tehranDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' });

/** True while it is one of the mourning days in Iran. */
export function isMourning(now: Date | number = Date.now()): boolean {
  return (MOURNING_DAYS as readonly string[]).includes(tehranDay.format(now));
}

/** The memorial page, under /fa only: the reel, clips and portraits of Dey 1404. */
export const MEMORIAL_PATH = '/yad';
