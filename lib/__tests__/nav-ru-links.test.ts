import { describe, expect, it } from 'vitest';
import { goesToEnglish, pageState } from '@/lib/i18n/paths';
import { NAV_RU, footerColumnsRu } from '@/lib/i18n/ru/shell';

const menuHrefs = (): string[] => {
  const top = NAV_RU.top.flatMap((t) => (t.kind === 'link' ? [t.href] : t.kind === 'menu' ? t.links.map((l) => l.href) : []));
  const regions = NAV_RU.regions.flatMap((r) => r.links.map((l) => l.href));
  const start = [NAV_RU.start.quiz.href, ...NAV_RU.start.links.map((l) => l.href)];
  const footer = footerColumnsRu().flatMap((c) => c.groups.flatMap((g) => g.links.map((l) => l.href)));
  return [...top, ...regions, ...start, ...footer, NAV_RU.cta.href, ...(NAV_RU.secondary ? [NAV_RU.secondary.href] : [])];
};

describe('Russian menu links', () => {
  it('every internal link is either a Russian page or marked to go to English (never through the 301)', () => {
    for (const href of menuHrefs().filter((h) => h.startsWith('/'))) {
      const path = href.split(/[?#]/)[0];
      const ru = pageState('ru', path === '/' ? '' : path);
      expect(goesToEnglish('ru', href)).toBe(ru === 'absent');
    }
  });

  it('the main button opens a Russian page', () => {
    expect(goesToEnglish('ru', NAV_RU.cta.href)).toBe(false);
  });

  it('the Russian USA guide is in the menu', () => {
    expect(NAV_RU.regions.find((r) => r.key === 'usa')?.links.some((l) => l.href === '/usa/o-1a-eb-1a-niw')).toBe(true);
  });

  it('English and Persian links are never rewritten', () => {
    expect(goesToEnglish('en', '/blog')).toBe(false);
    expect(goesToEnglish('fa', '/blog')).toBe(false);
    expect(goesToEnglish('ru', 'https://t.me/visaroads')).toBe(false);
    expect(goesToEnglish('ru', '/blog')).toBe(true);
    expect(goesToEnglish('ru', '/pnp/bc')).toBe(false);
  });
});
