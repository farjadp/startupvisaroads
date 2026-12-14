// ============================================================================
// lib/silk-road/site-v2.ts
// The website v2 (C04 Silk Road) switch. Off unless NEXT_PUBLIC_SITE_V2 is
// exactly "1", and only ever on for the Persian site: English renders the
// current design in both states. See .env.example.
// ============================================================================

type Env = Record<string, string | undefined>;

/** Is the v2 switch on at all? */
export function isSiteV2(env: Env = process.env): boolean {
  return env.NEXT_PUBLIC_SITE_V2 === '1';
}

/** Does this locale get the Silk Road shell and pages? Persian first, so only fa. */
export function siteV2For(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}

/** /destinations (template 01) exists only in Persian, only with the switch on; otherwise 404. */
export function destinationsAvailable(locale: string, env: Env = process.env): boolean {
  return siteV2For(locale, env);
}

/** /fa/services (template 05) exists only in Persian, only with the switch on; /en/services is the English page. */
export function faServicesAvailable(locale: string, env: Env = process.env): boolean {
  return siteV2For(locale, env);
}

/** /fa/book-meeting (template 08) exists only with the switch on; off, the middleware 301s it to /en/book-meeting as production does (FA_V2_OFF_TO_EN). /en/book-meeting is unchanged. */
export function bookMeetingAvailable(locale: string, env: Env = process.env): boolean {
  return siteV2For(locale, env);
}
