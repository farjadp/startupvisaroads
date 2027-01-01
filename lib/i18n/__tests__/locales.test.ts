import { describe, expect, it } from 'vitest';
import { LOCALE_META, PLANNED_LOCALES, SITE_LOCALES, SITE_LOCALE_PATTERN, isKnownLocale, isRtl, isSiteLocale, localeMeta, scriptOf } from '../locales';
import { LOCALES, ogLocale, schemaLanguage } from '../../seo';

describe('locale registry', () => {
  it('serves English, Persian and, since 31 Dec 2026, Russian', () => {
    expect([...SITE_LOCALES]).toEqual(['en', 'fa', 'ru']);
    expect([...LOCALES]).toEqual(['en', 'fa', 'ru']);
    expect(isSiteLocale('ru')).toBe(true);
    expect(isSiteLocale('ar')).toBe(false);
  });

  it('keeps the tags the site has always emitted for en and fa', () => {
    expect(ogLocale('en')).toBe('en_US');
    expect(ogLocale('fa')).toBe('fa_IR');
    expect(schemaLanguage('en')).toBe('en-US');
    expect(schemaLanguage('fa')).toBe('fa-IR');
    expect(ogLocale('xx')).toBe('en_US');
  });

  it('knows direction and script for the coming languages', () => {
    expect(isRtl('fa')).toBe(true);
    expect(isRtl('ar')).toBe(true);
    expect(isRtl('fr')).toBe(false);
    expect(isRtl('ru')).toBe(false);
    expect(scriptOf('ru')).toBe('cyrillic');
    expect(scriptOf('ar')).toBe('arabic');
    expect(scriptOf('fa')).toBe('arabic');
    expect(scriptOf('en')).toBe('latin');
  });

  it('registers ar, ru and fr; only ru is served; Chinese is dropped (31 Dec 2026)', () => {
    expect([...PLANNED_LOCALES]).toEqual(['ar', 'ru', 'fr']);
    expect(isSiteLocale('ar')).toBe(false);
    expect(isSiteLocale('fr')).toBe(false);
    expect(isKnownLocale('zh')).toBe(false);
    expect(SITE_LOCALE_PATTERN).toBe('en|fa|ru');
  });

  it('uses the URL segment as its key', () => {
    for (const [key, meta] of Object.entries(LOCALE_META)) expect(meta.code).toBe(key);
  });
});
