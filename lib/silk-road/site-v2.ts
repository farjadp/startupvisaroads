// ============================================================================
// lib/silk-road/site-v2.ts
// The website v2 (C04 Silk Road) switches, one per locale.
//   · Persian: NEXT_PUBLIC_SITE_V2 === "1" (live since 15 Dec 2026).
//   · Any other locale: listed in NEXT_PUBLIC_SITE_V2_LOCALES, comma-separated
//     (e.g. "en"). Empty or unset: that locale keeps the current design.
// Each language can be switched on, and rolled back, on its own
// (docs/i18n/multilingual-plan.md). isSiteV2() stays the Persian switch: its
// callers ask about the Persian site. See .env.example.
// ============================================================================

type Env = Record<string, string | undefined>;

/** Is the v2 switch on at all? */
export function isSiteV2(env: Env = process.env): boolean {
  return env.NEXT_PUBLIC_SITE_V2 === '1';
}

/** The non-Persian locales switched to v2 by NEXT_PUBLIC_SITE_V2_LOCALES. */
export function siteV2Locales(env: Env = process.env): string[] {
  return (env.NEXT_PUBLIC_SITE_V2_LOCALES ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item && item !== 'fa');
}

/** Does this locale get the Silk Road shell and pages? */
export function siteV2For(locale: string, env: Env = process.env): boolean {
  if (locale === 'fa') return isSiteV2(env);
  return siteV2Locales(env).includes(locale);
}

/** /destinations (template 01) exists only in Persian, only with the switch on; otherwise 404. */
export function destinationsAvailable(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}

/** /fa/services (template 05) exists only in Persian, only with the switch on; /en/services is the English page. */
export function faServicesAvailable(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}

/** /fa/book-meeting (template 08) exists only with the switch on; off, the middleware 301s it to /en/book-meeting as production does (FA_V2_OFF_TO_EN). /en/book-meeting is unchanged. */
export function bookMeetingAvailable(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}
