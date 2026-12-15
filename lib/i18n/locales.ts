// ============================================================================
// lib/i18n/locales.ts
// The one list of the site's languages (docs/i18n/multilingual-plan.md).
//
// SITE_LOCALES are the locales the site serves today. The others are known,
// so their tags and direction are decided in one place, but they have no
// routes, no sitemap entries and no hreflang until they launch. Launching one
// means adding it to SITE_LOCALES and to its path allowlist, nothing else.
// ============================================================================

export type Script = 'latin' | 'arabic' | 'han';

export type LocaleMeta = {
  /** The URL segment, e.g. /ar/... */
  code: string;
  /** The hreflang value. Chinese is Simplified only (Farjad, 15 Dec 2026). */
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
  zh: { code: 'zh', hreflang: 'zh-Hans', ogLocale: 'zh_CN', schemaLanguage: 'zh-Hans', englishName: 'Chinese', endonym: '简体中文', dir: 'ltr', script: 'han' },
  // Turkish is parked (not in Farjad's order of 15 Dec 2026).
  tr: { code: 'tr', hreflang: 'tr', ogLocale: 'tr_TR', schemaLanguage: 'tr', englishName: 'Turkish', endonym: 'Türkçe', dir: 'ltr', script: 'latin' },
} as const satisfies Record<string, LocaleMeta>;

export type KnownLocale = keyof typeof LOCALE_META;

/** The locales the site serves today, in menu order. */
export const SITE_LOCALES = ['en', 'fa'] as const;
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
