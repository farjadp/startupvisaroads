import { describe, expect, it } from 'vitest';
import { FA_PATHS } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';
import { EN_ONLY_PATHS } from '@/lib/fa/en-only-paths';
import { NEW_LOCALE_PAGES, isNeverTranslated, localeRedirectTarget, newLocalesIndexedFor, pageState } from '../paths';

const samples = ['/fa', '/fa/', '/fa/uk', '/fa/xyz-not-real', '/fa/country', '/fa/blog/x', '/fa/pricing', '/fa/destinations', '/fa/privacy', '/fa/opengraph-image', ...[...EN_ONLY_PATHS].map((p) => `/fa${p}`), ...FA_PATHS.map((p) => `/fa${p}`)];

describe('locale path states', () => {
  it('routes /fa exactly as faRedirectTarget does', () => {
    for (const v2 of ['1', '']) {
      process.env.NEXT_PUBLIC_SITE_V2 = v2;
      for (const p of samples) expect(localeRedirectTarget(p)).toBe(faRedirectTarget(p));
    }
  });

  it('leaves English, unprefixed and unlaunched locales alone', () => {
    for (const p of ['/en', '/en/pricing', '/pricing', '/ar', '/ar/pricing', '/ru/europe/spain', '/fr/contact', '/zh/x']) {
      expect(localeRedirectTarget(p)).toBeNull();
    }
  });

  it('sends a missing page of a launched new locale to its English original', () => {
    const served = (l: string) => l === 'ru';
    expect(localeRedirectTarget('/ru/country', served)).toBe('/en/country');
    expect(localeRedirectTarget('/ru/xyz-not-real', served)).toBeNull();
    expect(localeRedirectTarget('/ru', served)).toBeNull();
    expect(localeRedirectTarget('/ru/blog/x', served)).toBeNull();
  });

  it('has no new-locale page yet, so nothing joins hreflang', () => {
    for (const map of Object.values(NEW_LOCALE_PAGES)) expect(map.size).toBe(0);
    expect(pageState('ar', '/pricing')).toBe('absent');
    expect(newLocalesIndexedFor('/pricing', () => true)).toEqual([]);
  });

  it('keeps Persian states as the Persian allowlist says', () => {
    expect(pageState('en', '/anything')).toBe('indexed');
    expect(pageState('fa', '/pricing')).toBe('indexed');
    expect(pageState('fa', '/c10-work-permit')).toBe('absent');
  });

  it('never lists a never-translated page for a new locale', () => {
    expect(isNeverTranslated('/canada-startup-visa/cost')).toBe(true);
    expect(isNeverTranslated('/webinar')).toBe(true);
    expect(isNeverTranslated('/europe/spain')).toBe(false);
    for (const map of Object.values(NEW_LOCALE_PAGES)) for (const p of map.keys()) expect(isNeverTranslated(p)).toBe(false);
  });
});
