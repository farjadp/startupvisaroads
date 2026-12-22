// ============================================================================
// lib/idea/offer.ts
// The free places of the idea assessment (Farjad, 22 Dec 2026): the first five
// teams get the premium package, the next eight the standard one. How many
// are given is a number Farjad sets in /admin/bookings, stored in Setting.
// Client-safe; the database part is ./offer-store.ts.
// ============================================================================
export const OFFER = { premium: 5, standard: 8 } as const;
export const OFFER_KEY = 'idea_offer_given';

export type OfferLeft = { premium: number; standard: number };

const whole = (v: unknown, max: number) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : null);

/** A valid count of places given, or null. */
export function parseGiven(raw: unknown): OfferLeft | null {
  let v: unknown = raw;
  if (typeof raw === 'string') {
    try {
      v = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const o = (v ?? {}) as Record<string, unknown>;
  const premium = whole(o.premium, OFFER.premium);
  const standard = whole(o.standard, OFFER.standard);
  return premium === null || standard === null ? null : { premium, standard };
}

/** Places left. No row yet = none given; an unreadable row = null, so the page shows no number rather than a wrong one. */
export function leftFrom(stored: string | null | undefined): OfferLeft | null {
  const given = stored == null ? { premium: 0, standard: 0 } : parseGiven(stored);
  return given && { premium: OFFER.premium - given.premium, standard: OFFER.standard - given.standard };
}
