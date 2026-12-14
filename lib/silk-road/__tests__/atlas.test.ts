import { describe, expect, it } from 'vitest';
import { buildAtlas, assessmentCard, statusFor, guideHead, homeAtlas } from '../atlas';
import { atlasDestinations } from '@/content/fa/silk-road';
import { home } from '@/content/fa/home';
import { isFaPath } from '@/lib/fa/paths';

describe('v2 home destinations atlas', () => {
  const atlas = buildAtlas();

  it('has the fifteen Stitch destinations, each a real Persian page', () => {
    expect(atlas).toHaveLength(15);
    for (const d of atlas) expect(isFaPath(d.href), d.href).toBe(true);
    expect(new Set(atlas.map((d) => d.key)).size).toBe(15);
  });

  it('keeps every home route card (bar the quiz) with its live copy', () => {
    const cards = home.paths.cards.filter((c) => c.href !== '/which-path');
    for (const c of cards) {
      const d = atlas.find((a) => a.href === c.href);
      expect(d, c.href).toBeDefined();
      expect(d!.title).toBe(c.title);
      expect(d!.body).toBe(c.body);
      expect(d!.eyebrow).toBe(c.eyebrow);
      expect(d!.fromHomeCard).toBe(true);
      // The live card's title stays in the guide link's anchor text.
      expect(d!.linkText).toBe(`راهنمای ${c.title}`);
    }
    expect(atlas.find((d) => d.key === 'denmark')!.linkText).toBe('راهنمای ویزای استارتاپ دانمارک');
    expect(atlas.find((d) => d.key === 'canada')!.linkText).toBe('راهنمای کارآفرینی استانی کانادا');
    expect(atlas.filter((d) => d.fromHomeCard)).toHaveLength(cards.length);
  });

  it('gives the other ten their guide meta description, never empty', () => {
    for (const d of atlas.filter((a) => !a.fromHomeCard)) {
      expect(d.body.length, d.href).toBeGreaterThan(40);
      expect(d.title).toBe(d.name);
      // Audit 14 Dec (template 01 #3): the guide's own title head, never the bare country.
      expect(d.linkText, d.href).not.toBe(`راهنمای ${d.name}`);
      expect(d.linkText.length, d.href).toBeGreaterThan(`راهنمای ${d.name}`.length);
    }
    expect(atlas.find((d) => d.key === 'italy')!.linkText).toBe('راهنمای ویزای استارتاپ ایتالیا');
    expect(atlas.find((d) => d.key === 'uk')!.linkText).toBe('راهنمای ویزای استارتاپ انگلیس (Innovator Founder)');
    expect(atlas.find((d) => d.key === 'usa')!.linkText).toBe('راهنمای مسیرهای ویزای آمریکا برای فاندرها');
    expect(atlas.find((d) => d.key === 'chile')!.linkText).toBe('راهنمای استارتاپ شیلی');
  });

  it('cuts a guide title to its head without a trailing year', () => {
    expect(guideHead('ویزای استارتاپ فنلاند ۲۰۲۶ — راهنمای کامل بنیان‌گذار ایرانی')).toBe('ویزای استارتاپ فنلاند');
    expect(guideHead('استارتاپ شیلی ۲۰۲۶: کمک بلاعوض BIG 13، ویزا و شرایط')).toBe('استارتاپ شیلی');
    expect(guideHead('بدون جداکننده')).toBe('بدون جداکننده');
  });

  it('takes status tags from lib/nav.ts', () => {
    expect(atlas.find((d) => d.key === 'israel')!.status).toBe('باز نیست');
    expect(atlas.find((d) => d.key === 'canada')!.status).toBe('استارتاپ ویزا · متوقف');
    expect(atlas.find((d) => d.key === 'denmark')!.status).toBeNull();
    expect(statusFor({ href: '/x', statusFrom: '/not-in-nav' })).toBeNull();
  });

  it('uses only credited photos, each with Persian alt text', async () => {
    const { readFileSync, existsSync } = await import('node:fs');
    const credits = JSON.parse(readFileSync('public/fa/img/credits.json', 'utf8')) as Record<string, unknown>;
    for (const d of atlasDestinations) {
      if (!d.image) continue;
      expect(existsSync(`public/fa/img/${d.image}.webp`), d.key).toBe(true);
      expect(credits[d.image], d.key).toBeTruthy();
      expect(d.imageAlt, d.key).toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('the home atlas leaves Israel out (closed to Iranian passports) and keeps the rest in order', () => {
    const h = homeAtlas();
    expect(h.map((d) => d.key)).not.toContain('israel');
    expect(h.map((d) => d.key)).toEqual(atlas.map((d) => d.key).filter((k) => k !== 'israel'));
    expect(h).toHaveLength(14);
  });

  it('gives every home strip a photo of its own country (UK and USA since 14 Dec 2026)', () => {
    for (const d of homeAtlas()) expect(d.image, d.key).toBeTruthy();
    expect(atlas.find((d) => d.key === 'uk')!.image).toBe('uk');
    expect(atlas.find((d) => d.key === 'usa')!.image).toBe('usa');
    expect(atlas.find((d) => d.key === 'uk')!.imageAlt).toContain('لندن');
    expect(atlas.find((d) => d.key === 'usa')!.imageAlt).toContain('واشنگتن');
  });

  it('keeps the quiz card for the band under the atlas', () => {
    expect(assessmentCard().href).toBe('/which-path');
  });
});
