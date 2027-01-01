// ============================================================================
// lib/i18n/switcher.ts
// The language switcher's list (header, drawer, footer): every language in
// which the current page really exists, each named in its own script
// (فارسی · English · Русский), with the path of its twin.
//
// en and fa keep the rule the header always had (localeSwitchTarget, and the
// other site's home when a page has no twin), so /en and /fa still link where
// they did. A new locale (ru, later ar, fr) appears only once it is served
// (SITE_LOCALES), on every page: the page's twin when it is listed for it
// (NEW_LOCALE_PAGES), otherwise that locale's home, so no link ever points at
// a page that would 301 or 404.
// ============================================================================
import { localeSwitchTarget } from '@/lib/fa/paths';
import { LOCALE_META, PLANNED_LOCALES, isSiteLocale, type KnownLocale } from './locales';
import { englishPageExists, pageState } from './paths';

export type LanguageOption = {
  locale: KnownLocale;
  /** Path without the locale prefix, for the routing Link with `locale`. */
  href: string;
  /** The language's own name in its own script. */
  label: string;
  dir: 'ltr' | 'rtl';
  current: boolean;
};

/** Menu order: Persian first (the site's first audience), then English, then the new locales. */
const ORDER: readonly KnownLocale[] = ['fa', 'en', ...PLANNED_LOCALES];

function clean(path: string): string {
  const p = path.split(/[?#]/)[0] || '/';
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
}

export function languageOptions(
  pathname: string,
  current: string,
  isServed: (locale: string) => boolean = isSiteLocale,
): LanguageOption[] {
  const path = clean(pathname);
  const out: LanguageOption[] = [];
  for (const locale of ORDER) {
    const meta = LOCALE_META[locale];
    let href: string | null;
    if (locale === current) href = path;
    else if (locale === 'en' || locale === 'fa') {
      if (current === 'en' || current === 'fa') href = localeSwitchTarget(path, locale) || '/';
      // From a new locale: the English original always exists (same slug); the Persian twin may not.
      else href = locale === 'en' ? (englishPageExists(path) || path === '/' ? path : '/') : localeSwitchTarget(path, 'fa') || '/';
    } else {
      // Served locales show on every page (Farjad, 1 Jan 2027): the twin when it exists, else that locale's home.
      if (!isServed(locale)) href = null;
      else href = path === '/' || pageState(locale, path) !== 'absent' ? path : '/';
    }
    if (href === null) continue;
    out.push({ locale, href, label: meta.endonym, dir: meta.dir, current: locale === current });
  }
  return out;
}
