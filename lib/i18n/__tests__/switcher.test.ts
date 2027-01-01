import { describe, expect, it } from 'vitest';
import { languageOptions } from '@/lib/i18n/switcher';
import { localeSwitchTarget } from '@/lib/fa/paths';

const served = (...l: string[]) => (x: string) => ['en', 'fa', ...l].includes(x);

describe('languageOptions', () => {
  it('today (ru served): فارسی, English, Русский on every page, current marked; ru without a twin goes home', () => {
    const o = languageOptions('/pricing', 'en');
    expect(o.map((x) => x.label)).toEqual(['فارسی', 'English', 'Русский']);
    expect(o.find((x) => x.locale === 'ru')?.href).toBe('/');
    expect(o.find((x) => x.current)?.locale).toBe('en');
  });

  it('keeps the old header target for the other language', () => {
    for (const p of ['/', '/pricing', '/about', '/europe/spain', '/pnp/bc', '/blog/some-post']) {
      const fa = languageOptions(p, 'en').find((x) => x.locale === 'fa')!;
      expect(fa.href).toBe(localeSwitchTarget(p, 'fa') || '/');
    }
  });

  it('never lists ru while it is not served, whatever the page', () => {
    expect(languageOptions('/', 'en', served()).some((x) => x.locale === 'ru')).toBe(false);
  });

  it('lists ru on the home once ru is served, and on a page ru does not have it links the ru home', () => {
    expect(languageOptions('/', 'en', served('ru')).map((x) => x.label)).toEqual(['فارسی', 'English', 'Русский']);
    expect(languageOptions('/canada/start-up-visa', 'en', served('ru')).find((x) => x.locale === 'ru')?.href).toBe('/');
  });

  it('from a ru page, English is the same slug', () => {
    const en = languageOptions('/', 'ru', served('ru')).find((x) => x.locale === 'en')!;
    expect(en.href).toBe('/');
  });

  it('labels carry their own direction', () => {
    const fa = languageOptions('/', 'en').find((x) => x.locale === 'fa')!;
    expect(fa.dir).toBe('rtl');
  });
});
