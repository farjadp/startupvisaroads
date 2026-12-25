// ============================================================================
// lib/christmas.ts
// The English site's Christmas season (Farjad, 24 Dec 2026): on until the end
// of 14 January 2027 on Toronto's clock, then off by itself with no deploy.
// Pure and client-safe. Outside production, ?xmas=d|e|f previews a variant
// on any day.
// ============================================================================

export type ChristmasVariant = 'd' | 'e' | 'f';

/** The variant production shows during the season. */
export const CHRISTMAS_VARIANT: ChristmasVariant = 'e';

/** First and last day, inclusive, as YYYY-MM-DD in Toronto. */
export const CHRISTMAS_FROM = '2026-12-01';
export const CHRISTMAS_UNTIL = '2027-01-14';

const torontoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' });

/** True from 1 December 2026 through 14 January 2027, Toronto time. */
export function isChristmasSeason(now: Date | number = Date.now()): boolean {
  const day = torontoDay.format(now);
  return day >= CHRISTMAS_FROM && day <= CHRISTMAS_UNTIL;
}

/** The variant to draw now, or null when the season is over. */
export function christmasVariant(now: Date | number, preview: string | null, production: boolean): ChristmasVariant | null {
  if (!production && (preview === 'd' || preview === 'e' || preview === 'f')) return preview;
  return isChristmasSeason(now) ? CHRISTMAS_VARIANT : null;
}
