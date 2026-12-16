// ============================================================================
// components/silk-road/partners/words.ts
// The only new strings on /fa/partners v2; everything else is content/partners.ts.
// English (/en/partners v2): the same three slots plus the booking frame's
// chrome, in plain English; the page copy itself is content/partners.ts.
// ============================================================================
export const partnerWords = {
  /** live nav label (lib/nav.ts). */
  crumb: 'همکاری با مؤسسات مهاجرت',
  /** new (spec 21 §3): the boundary card's tag. */
  boundaryTag: 'مرز روشن خدمات',
  /** new, sr-only (spec 21 §3): the heading over the two lists. */
  forHeading: 'برای چه کسانی',
} as const;

/** English v2: home crumb, nav label (lib/nav.ts) and the UI chrome. */
export const partnerWordsEn = {
  home: 'Home',
  crumb: 'For immigration firms',
  breadcrumb: 'Breadcrumb',
  boundaryTag: 'Where our service stops',
  forHeading: 'Who it is for',
  newWindow: '(opens in a new tab)',
  opening: 'The calendar is opening',
  slow: 'Calendar not loading? Open the booking page in a new tab, or book on Telegram.',
  skipFrame: 'Skip the calendar',
} as const;
