// ============================================================================
// lib/i18n/paths.ts
// "Does this page exist in this language, and may Google index it?" for every
// locale, in one place (docs/i18n/multilingual-plan.md, Step 0).
//
// Each path is in one of three states per locale:
//   absent   — no page: a launched locale 301s it to /en (never English text
//              inside another language's shell)
//   noindex  — built but not reviewed: served with noindex, out of the
//              sitemap, no hreflang to it
//   indexed  — reviewed: indexable, in the sitemap, paired by hreflang
//
// English is the source site. Persian keeps its own allowlist
// (lib/fa/paths.ts), read through here unchanged. A new locale lists its
// wave-1 pages in NEW_LOCALE_PAGES; everything it does not list is absent.
// ============================================================================
import { EN_TO_FA, FA_NOINDEX, isFaListed, isFaPath } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';
import { EN_ONLY_PATHS } from '@/lib/fa/en-only-paths';
import { PLANNED_LOCALES, isSiteLocale } from './locales';

export type PageState = 'absent' | 'noindex' | 'indexed';
export type PlannedLocale = (typeof PLANNED_LOCALES)[number];

/**
 * Wave-1 pages per planned locale, by English path (English slugs in every
 * language, plan 7.2). Empty until a translation exists. A page enters as
 * 'noindex' and becomes 'indexed' only after review (a paid native reviewer,
 * or Farjad's recorded acceptance of model-only review for that language).
 */
/**
 * Russian wave 1 (31 Dec 2026). Model-only review accepted by Farjad for ru
 * («شروع کن. همه ایندکس بشن», docs/i18n/multilingual-plan.md 8.3): every page
 * passed the fact lock and a second-reader model review, so all are indexed.
 * The Netherlands guide is held until its English corrections are approved.
 */
export const RU_WAVE1_PATHS = [
  '',
  '/destinations',
  // '/pricing' held: its words are the admin-edited pricing document, which has
  // English and Persian fields only (lib/pricing/types.ts). Russian needs a
  // decision on who keeps Russian text in step when the admin edits it.
  '/contact',
  '/book-meeting',
  '/about',
  '/faq',
  '/mentorship',
  '/services',
  '/privacy',
  '/terms',
  '/europe/spain',
  '/usa/o-1a-eb-1a-niw',
  '/pnp/alberta',
  '/pnp/manitoba',
  '/pnp/bc',
] as const;

export const NEW_LOCALE_PAGES: Record<PlannedLocale, ReadonlyMap<string, Exclude<PageState, 'absent'>>> = {
  ar: new Map(),
  ru: new Map(RU_WAVE1_PATHS.map((p) => [p, 'indexed' as const])),
  fr: new Map(),
};

/** Never translated into a new locale (plan 3.3). A test keeps them out of NEW_LOCALE_PAGES. */
export const NEVER_TRANSLATED_PREFIXES = [
  '/canada-startup-visa',
  '/startup-visa-canada',
  '/startupworkpermit',
  '/webinar',
  '/landing/pnp-landing/pnp-farsi',
  '/admin',
  '/unsubscribe',
] as const;

export function isNeverTranslated(path: string): boolean {
  const clean = normalise(path);
  return NEVER_TRANSLATED_PREFIXES.some((p) => clean === p || clean.startsWith(`${p}/`));
}

function normalise(path: string): string {
  if (!path || path === '/') return '';
  return path.endsWith('/') ? path.slice(0, -1) : path;
}

function isPlanned(locale: string): locale is PlannedLocale {
  return (PLANNED_LOCALES as readonly string[]).includes(locale);
}

/** The state of a locale-agnostic static path in a locale. */
export function pageState(locale: string, path: string, v2: boolean = process.env.NEXT_PUBLIC_SITE_V2 === '1'): PageState {
  const clean = normalise(path);
  if (locale === 'en') return 'indexed';
  if (locale === 'fa') {
    if (!isFaPath(clean) || !isFaListed(clean, v2)) return 'absent';
    return FA_NOINDEX.has(clean) ? 'noindex' : 'indexed';
  }
  if (isPlanned(locale)) return NEW_LOCALE_PAGES[locale].get(clean) ?? 'absent';
  return 'absent';
}

/**
 * The served new locales (not en, not fa) where this page is indexable, for
 * hreflang. Empty until one of them launches, so en and fa output is unchanged.
 */
export function newLocalesIndexedFor(path: string, isServed: (locale: string) => boolean = isSiteLocale): PlannedLocale[] {
  return PLANNED_LOCALES.filter((l) => isServed(l) && pageState(l, path) === 'indexed');
}

/**
 * Middleware: where a request for a missing localized page goes, or null to
 * let it through. /fa keeps its own rules (faRedirectTarget) exactly. A
 * launched new locale sends an absent page to its English original when that
 * exists. A planned locale that has not launched is left alone: it is not a
 * route yet.
 */
export function localeRedirectTarget(pathname: string, isServed: (locale: string) => boolean = isSiteLocale): string | null {
  if (pathname === '/fa' || pathname.startsWith('/fa/')) return faRedirectTarget(pathname);
  const match = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  if (!match) return null;
  const [, locale, rawRest = ''] = match;
  if (!isPlanned(locale) || !isServed(locale)) return null;
  const rest = normalise(rawRest);
  // Admin has no Russian side: /ru/admin goes to /en/admin with the rest below.
  if (rest === '/opengraph-image') return null;
  if (pageState(locale, rest) !== 'absent') return null;
  // Everything a new locale has not translated (articles, the blog, tools,
  // unknown paths) goes to the English original: never English text inside
  // the Russian shell, never a Russian 404 for a page English has.
  return `/en${rest}`;
}

/** Does this path have an English page? (English-only pages, or the English side of an en/fa pair.) */
export function englishPageExists(path: string): boolean {
  const clean = normalise(path);
  return EN_ONLY_PATHS.has(clean) || EN_TO_FA.has(clean);
}

/**
 * Should a menu link to this internal href go to the English page from this
 * locale? True in a new locale (ru, later ar/fr) when the page has no
 * translation there: the shell links straight to /en instead of through the
 * 301 (components/silk-road/SrLink.tsx). Always false for en and fa.
 */
export function goesToEnglish(locale: string, href: string): boolean {
  if (!isPlanned(locale)) return false;
  if (!href.startsWith('/') || href.startsWith('//')) return false;
  return pageState(locale, href.split(/[?#]/)[0]) === 'absent';
}
