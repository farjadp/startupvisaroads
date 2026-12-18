// ============================================================================
// lib/consent.ts
// The visitor's choice about non-essential cookies (Google Analytics 4 and
// the OpenAI Ads pixel). Stored in one first-party cookie so the server can
// read it too (lib/openaiAds.ts sends nothing without it).
//
// No cookie = no choice yet = nothing non-essential loads. The choice lasts
// 180 days, then the banner asks again. Isomorphic: no browser or Node APIs
// at import time.
// ============================================================================

export const CONSENT_COOKIE = 'vr_consent';
export type ConsentValue = 'granted' | 'denied';
/** 180 days, in seconds. */
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 180;

/** Fired on window when the choice changes (detail: ConsentValue). */
export const CONSENT_CHANGE_EVENT = 'vr-consent-change';
/** Fired on window to show the banner again ("cookie settings"). */
export const CONSENT_OPEN_EVENT = 'vr-consent-open';

/** Cookies the non-essential scripts set; removed when consent is withdrawn. */
export const NON_ESSENTIAL_COOKIE_PATTERNS: RegExp[] = [/^_ga$/, /^_ga_/, /^_gid$/, /^_gat/, /^__obref$/, /^__oppref$/];

export function parseConsent(raw: string | undefined | null): ConsentValue | null {
  return raw === 'granted' || raw === 'denied' ? raw : null;
}

/** Reads the choice from a `document.cookie`-style string. */
export function consentFromCookieString(cookie: string): ConsentValue | null {
  for (const part of cookie.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === CONSENT_COOKIE) return parseConsent(decodeURIComponent(v.join('=')));
  }
  return null;
}

/** The Set-Cookie string for a choice. */
export function consentCookieString(value: ConsentValue, secure: boolean): string {
  return `${CONSENT_COOKIE}=${value}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
}

export function isNonEssentialCookie(name: string): boolean {
  return NON_ESSENTIAL_COOKIE_PATTERNS.some((re) => re.test(name));
}
