// ============================================================================
// lib/i18n/locales.ts
// The one list of the site's languages (docs/i18n/multilingual-plan.md).
//
// SITE_LOCALES are the locales the site serves today. The others are known,
// so their tags and direction are decided in one place, but they have no
// routes, no sitemap entries and no hreflang until they launch. Launching one
// means adding it to SITE_LOCALES and to its path allowlist, nothing else.
// ============================================================================

export type Script = 'latin' | 'arabic' | 'cyrillic' | 'han';

export type LocaleMeta = {
  /** The URL segment, e.g. /ar/... */
  code: string;
  /** The hreflang value. */
  hreflang: string;
  /** Open Graph og:locale. */
  ogLocale: string;
  /** schema.org inLanguage. */
  schemaLanguage: string;
  /** The language's name in English, for Organization.availableLanguage. */
  englishName: string;
  /** The language's name in its own script, for the language switcher. */
  endonym: string;
  dir: 'ltr' | 'rtl';
  script: Script;
};

export const LOCALE_META = {
  en: { code: 'en', hreflang: 'en', ogLocale: 'en_US', schemaLanguage: 'en-US', englishName: 'English', endonym: 'English', dir: 'ltr', script: 'latin' },
  fa: { code: 'fa', hreflang: 'fa', ogLocale: 'fa_IR', schemaLanguage: 'fa-IR', englishName: 'Persian', endonym: 'فارسی', dir: 'rtl', script: 'arabic' },
  ar: { code: 'ar', hreflang: 'ar', ogLocale: 'ar_AR', schemaLanguage: 'ar', englishName: 'Arabic', endonym: 'العربية', dir: 'rtl', script: 'arabic' },
  fr: { code: 'fr', hreflang: 'fr', ogLocale: 'fr_FR', schemaLanguage: 'fr', englishName: 'French', endonym: 'Français', dir: 'ltr', script: 'latin' },
  ru: { code: 'ru', hreflang: 'ru', ogLocale: 'ru_RU', schemaLanguage: 'ru', englishName: 'Russian', endonym: 'Русский', dir: 'ltr', script: 'cyrillic' },
  // Chinese was dropped on 31 Dec 2026 (mainland readers search Baidu, Bing,
  // Doubao, DeepSeek and Xiaohongshu, where our Google and ChatGPT visibility
  // does not reach). It is re-added here if that decision changes.
  // Turkish is parked (not in Farjad's order of 15 Dec 2026).
  tr: { code: 'tr', hreflang: 'tr', ogLocale: 'tr_TR', schemaLanguage: 'tr', englishName: 'Turkish', endonym: 'Türkçe', dir: 'ltr', script: 'latin' },
} as const satisfies Record<string, LocaleMeta>;

export type KnownLocale = keyof typeof LOCALE_META;

/**
 * Registered, not launched (Farjad, 31 Dec 2026: Arabic, Russian, French).
 * They have no routes yet: next-intl does not know them, so /ar, /ru and /fr
 * resolve to nothing new. A locale moves into SITE_LOCALES on launch day.
 */
export const PLANNED_LOCALES = ['ar', 'ru', 'fr'] as const satisfies readonly KnownLocale[];

/**
 * The locales the site serves today, in menu order. Russian since 31 Dec 2026
 * (wave 1 only: lib/i18n/paths.ts NEW_LOCALE_PAGES.ru; every other /ru path
 * 301s to its English original).
 */
export const SITE_LOCALES = ['en', 'fa', 'ru'] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

export const DEFAULT_SITE_LOCALE: SiteLocale = 'en';

export function isKnownLocale(value: string): value is KnownLocale {
  return Object.prototype.hasOwnProperty.call(LOCALE_META, value);
}

export function isSiteLocale(value: string): value is SiteLocale {
  return (SITE_LOCALES as readonly string[]).includes(value);
}

/** Metadata for a locale; anything unknown falls back to English. */
export function localeMeta(locale: string): LocaleMeta {
  return isKnownLocale(locale) ? LOCALE_META[locale] : LOCALE_META[DEFAULT_SITE_LOCALE];
}

export function isRtl(locale: string): boolean {
  return localeMeta(locale).dir === 'rtl';
}

export function scriptOf(locale: string): Script {
  return localeMeta(locale).script;
}

/** `(en|fa|ru)`, for path regexes: only the served locales. */
export const SITE_LOCALE_PATTERN = SITE_LOCALES.join('|');
