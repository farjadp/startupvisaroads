import { describe, expect, it } from 'vitest';
import { LOCALE_META, SITE_LOCALES, isRtl, isSiteLocale, localeMeta } from '../locales';
import { LOCALES, ogLocale, schemaLanguage } from '../../seo';

describe('locale registry', () => {
  it('serves only English and Persian until a language launches', () => {
    expect([...SITE_LOCALES]).toEqual(['en', 'fa']);
    expect([...LOCALES]).toEqual(['en', 'fa']);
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
    expect(localeMeta('zh').hreflang).toBe('zh-Hans');
    expect(localeMeta('zh').script).toBe('han');
  });

  it('uses the URL segment as its key', () => {
    for (const [key, meta] of Object.entries(LOCALE_META)) expect(meta.code).toBe(key);
  });
});
