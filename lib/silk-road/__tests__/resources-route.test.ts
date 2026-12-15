import React from 'react';
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FA_PATHS, FA_PAIRED, FA_V2_ONLY, FA_V2_OFF_TO_EN, isFaListed, isFaPath } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';
import { RESOURCE_PATHS } from '@/lib/fa/resource-paths';
import { metaDescription, resources } from '@/lib/silk-road/resources';
import { resourcesLibraryJsonLd, resourcePageJsonLd } from '@/lib/silk-road/resources-json-ld';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href: `/fa${href}`, ...rest }, children),
}));
vi.mock('@/lib/analytics', () => ({ trackNav: vi.fn() }));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const prev = process.env.NEXT_PUBLIC_SITE_V2;
beforeAll(() => {
  process.env.NEXT_PUBLIC_SITE_V2 = '1';
});
afterAll(() => {
  process.env.NEXT_PUBLIC_SITE_V2 = prev;
});

describe('resource paths behind the v2 switch', () => {
  it('are Persian-only, unlisted while off, and keep production 301s to /en while off', () => {
    for (const p of RESOURCE_PATHS) {
      expect(isFaPath(p)).toBe(true);
      expect((FA_PATHS as readonly string[]).includes(p)).toBe(true);
      expect(FA_PAIRED[p as (typeof FA_PATHS)[number]]).toBeNull();
      expect(FA_V2_ONLY.has(p)).toBe(true);
      expect(FA_V2_OFF_TO_EN.has(p)).toBe(true);
      expect(isFaListed(p, false)).toBe(false);
      expect(faRedirectTarget(`/fa${p}`, false)).toBe(`/en${p}`);
      expect(faRedirectTarget(`/fa${p}`, true)).toBeNull();
    }
  });
});

async function render(node: Promise<React.ReactElement> | React.ReactElement) {
  return renderToStaticMarkup(await node);
}
/** Visible text: Latin runs are wrapped in their own spans (SrLatin). */
const text = (html: string) => html.replace(/<[^>]+>/g, '');

describe('/fa/resources (template 17)', () => {
  it('404s with the switch off and on /en', async () => {
    const mod = await import('@/app/[locale]/(public)/resources/page');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    await expect(mod.default({ params: Promise.resolve({ locale: 'fa' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) })).toEqual({});
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    await expect(mod.default({ params: Promise.resolve({ locale: 'en' }) })).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('renders one h1, every card with a plain title link and download link, and the count', async () => {
    const mod = await import('@/app/[locale]/(public)/resources/page');
    const out = await render(mod.default({ params: Promise.resolve({ locale: 'fa' }) }));
    expect(out.match(/<h1[ >]/g)).toHaveLength(1);
    expect(out).toContain('فایل‌های رایگان برای آماده‌شدن');
    expect(out).toContain('۴ منبع · ۸ فایل');
    for (const r of resources()) {
      expect(out).toContain(`href="/fa/resources/${r.slug}"`);
      expect(out).toContain(`href="${r.primary.href}"`);
    }
    // Size on the button, only where meta states it.
    expect(text(out)).toContain('دانلود PDF · ۱۵ مگابایت');
    expect(text(out)).toContain('دانلود نسخه‌ی فارسی · PDF');
    // Provenance links once per guide.
    expect(out.match(/href="\/fa\/europe\/finland#sources"/g)).toHaveLength(1);
    // No filters with four resources (spec 17 §5.3).
    expect(out).not.toContain('role="radiogroup"');
    expect(out).not.toContain('type="search"');
    const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) });
    expect(String((meta.title as { absolute: string }).absolute)).toContain('فایل‌های رایگان مهاجرت کارآفرینی');
    expect(meta.alternates?.canonical).toMatch(/\/fa\/resources$/);
  });

  it('describes the collection truthfully in JSON-LD', () => {
    const [page, crumbs] = resourcesLibraryJsonLd(resources()) as unknown as [Record<string, any>, Record<string, any>];
    expect(page['@type']).toBe('CollectionPage');
    expect(page.mainEntity.numberOfItems).toBe(4);
    const first = page.mainEntity.itemListElement[0].item;
    expect(first['@type']).toBe('DigitalDocument');
    expect(first.isAccessibleForFree).toBe(true);
    expect(first.isBasedOn).toMatch(/\/fa\/europe\/finland$/);
    expect(first).not.toHaveProperty('numberOfPages');
    expect(JSON.stringify(page)).not.toMatch(/aggregateRating|offers|InteractionCounter/);
    expect(crumbs['@type']).toBe('BreadcrumbList');
  });
});

describe('/fa/resources/<slug> (template 18)', () => {
  it('404s for an unknown slug and with the switch off', async () => {
    const mod = await import('@/app/[locale]/(public)/resources/[slug]/page');
    await expect(mod.default({ params: Promise.resolve({ locale: 'fa', slug: 'nope' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    await expect(mod.default({ params: Promise.resolve({ locale: 'fa', slug: 'alberta-fges-slides' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    expect(mod.generateStaticParams().map((p) => p.slug)).toEqual(resources().filter((r) => r.detail).map((r) => r.slug));
  });

  it('renders the Chile checklist with its status, every version and every section in the HTML', async () => {
    const mod = await import('@/app/[locale]/(public)/resources/[slug]/page');
    const out = await render(mod.default({ params: Promise.resolve({ locale: 'fa', slug: 'start-up-chile-big13-checklist' }) }));
    expect(out.match(/<h1[ >]/g)).toHaveLength(1);
    expect(text(out)).toContain('مهلت BIG 13'); // the guide's live status
    for (const f of resources().find((r) => r.slug === 'start-up-chile-big13-checklist')!.files) expect(out).toContain(`href="${f.href}"`);
    // Closed sections stay in the HTML (crawlers); the first is open.
    const chile = resources().find((r) => r.slug === 'start-up-chile-big13-checklist')!;
    expect(out.match(/role="region"[^>]*hidden=""/g)).toHaveLength(chile.detail!.sections.length - 1);
    expect(text(out)).toContain(resources().find((r) => r.slug === 'start-up-chile-big13-checklist')!.detail!.sections[3].title);
    expect(out).toContain('target="_blank"');
    expect(out).toContain('href="/fa/book-meeting"');
    const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa', slug: 'start-up-chile-big13-checklist' }) });
    expect(String((meta.title as { absolute: string }).absolute)).toContain('چک‌لیست درخواست Start-Up Chile BIG 13 — فایل رایگان');
  });

  it('emits one DigitalDocument per file and the review date where stated', () => {
    const fges = resources().find((r) => r.slug === 'alberta-fges-slides')!;
    const [page] = resourcePageJsonLd(fges) as unknown as [Record<string, any>];
    expect(page.mainEntity).toHaveLength(2);
    expect(page.mainEntity[0].dateModified).toBe('2026-12-02');
    expect(page.mainEntity[1].inLanguage).toBe('en');
  });

  it('trims a long description at a sentence end', () => {
    const long = 'الف '.repeat(30) + 'پایان جمله‌ی اول. ' + 'ب '.repeat(80);
    const d = metaDescription(long);
    expect(d.length).toBeLessThanOrEqual(155);
    expect(d.endsWith('.')).toBe(true);
    expect(metaDescription('کوتاه')).toBe('کوتاه');
  });
});
