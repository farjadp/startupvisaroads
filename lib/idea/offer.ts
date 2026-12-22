// ============================================================================
// lib/idea/offer.ts
// The free places of the idea assessment (Farjad, 22 Dec 2026): the first five
// teams get the premium package, the next eight the standard one, in the order
// they book their session. Places are counted from the confirmed bookings; a
// cancelled one frees its place by itself, and /admin/bookings holds the
// number of teams that never came (Setting), which frees theirs.
// Client-safe; the database part is ./offer-store.ts.
// ============================================================================
export const OFFER = { premium: 5, standard: 8 } as const;
export const OFFER_KEY = 'idea_offer_absent';
export const ABSENT_MAX = 50;

export type OfferLeft = { premium: number; standard: number };

/** The stored number of absent teams: no row = 0, anything damaged = null. */
export function parseAbsent(raw: unknown): number | null {
  if (raw === null || raw === undefined) return 0;
  const n = typeof raw === 'string' && /^\d{1,2}$/.test(raw) ? Number(raw) : raw;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= ABSENT_MAX ? n : null;
}

/** Places left after `booked` confirmed sessions, of which `absent` never took place. */
export function leftFrom(booked: number, absent: number): OfferLeft {
  const taken = Math.max(0, booked - absent);
  const premium = Math.min(OFFER.premium, taken);
  return { premium: OFFER.premium - premium, standard: OFFER.standard - Math.min(OFFER.standard, taken - premium) };
}
