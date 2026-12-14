// ============================================================================
// lib/silk-road/links.ts
// The v2 links (SrTrackedLink, SrMasthead actions) go through next-intl's
// Link, which adds the locale itself. An href that already carries /fa or
// /en would come out as /fa/fa/… (a 404: the /fa/pricing hero did this,
// SEO gate 14 Dec 2026). localeless() drops one leading locale segment so a
// caller cannot double it; anything else is returned unchanged.
// ============================================================================
const LOCALE_PREFIX = /^\/(fa|en)(?=\/|\?|#|$)/;

export function localeless(href: string): string {
  if (!href.startsWith('/')) return href;
  const out = href.replace(LOCALE_PREFIX, '');
  return out === '' ? '/' : out.startsWith('?') || out.startsWith('#') ? `/${out}` : out;
}
