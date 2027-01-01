// ============================================================================
// lib/blog-pins.ts
// An article held in the blog's featured slot until a date, in one locale.
// While a pin is active and its article is published, getBlogIndexData puts
// it first on the unfiltered index and keeps it out of the grid; after
// `until` the newest-first order returns by itself. No database field.
// ============================================================================

export type BlogPin = { locale: string; slug: string; until: string };

/** Farjad's 1 Jan 2027 announcement: Evidence and the new cooperation model, pinned for two months. */
export const EVIDENCE_NEWS = {
  slug: 'visaroads-evidence-free-new-cooperation-model',
  until: '2027-03-01T00:00:00+03:30',
} as const;

export const BLOG_PINS: readonly BlogPin[] = [{ locale: 'fa', ...EVIDENCE_NEWS }];

/** The pin in force for this locale now, or null. The first listed wins. */
export function activePin(locale: string, now: Date = new Date(), pins: readonly BlogPin[] = BLOG_PINS): BlogPin | null {
  return pins.find((p) => p.locale === locale && now.getTime() < new Date(p.until).getTime()) ?? null;
}

/** Is the Evidence news still pinned? The idea-assessment page shows its link for the same time. */
export function evidenceNewsActive(now: Date = new Date()): boolean {
  return now.getTime() < new Date(EVIDENCE_NEWS.until).getTime();
}
