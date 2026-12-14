import { describe, it, expect, vi } from 'vitest';
import { faServicesAvailable } from '@/lib/silk-road/site-v2';
import { FA_NOINDEX, FA_PATHS, FA_PAIRED, FA_V2_ONLY, FA_V2_OFF_TO_EN, faTwinOf, isFaListed, isFaPath, localeSwitchTarget } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';
import { servicesLabels } from '@/content/fa/silk-road-labels';
import { buildAlternates } from '@/lib/seo';
import { page } from '@/content/fa/services';

describe('/fa/services behind the v2 switch (spec 05 §1.2)', () => {
  it('exists only in Persian with the switch on', () => {
    expect(faServicesAvailable('fa', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(faServicesAvailable('fa', {})).toBe(false);
    expect(faServicesAvailable('en', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(false);
  });

  it('is a Persian path, v2 only, unpaired and noindex until original copy (SEO gate 14 Dec 2026)', () => {
    expect(isFaPath('/services')).toBe(true);
    expect((FA_PATHS as readonly string[]).includes('/services')).toBe(true);
    expect(FA_PAIRED['/services' as (typeof FA_PATHS)[number]]).toBeNull();
    expect(FA_V2_ONLY.has('/services')).toBe(true);
    expect(FA_NOINDEX.has('/services')).toBe(true);
    expect(servicesLabels.noindexTodo).toBe(true);
    expect(isFaListed('/services', false)).toBe(false);
    expect(faTwinOf('/mentorship', false)).toBe('/mentorship');
  });

  it('with v2 off, /fa/services 301s to /en/services as production does today', () => {
    expect(FA_V2_OFF_TO_EN.has('/services')).toBe(true);
    expect(faRedirectTarget('/fa/services', false)).toBe('/en/services');
    expect(faRedirectTarget('/fa/services/', false)).toBe('/en/services/');
    expect(faRedirectTarget('/fa/services', true)).toBeNull();
    expect(faRedirectTarget('/fa/mentorship', false)).toBeNull();
  });

  it('/en/services never advertises the Persian page, switch on or off', () => {
    const prev = process.env.NEXT_PUBLIC_SITE_V2;
    try {
      for (const v of ['', '1']) {
        process.env.NEXT_PUBLIC_SITE_V2 = v;
        expect(JSON.stringify(buildAlternates('/services', 'en'))).not.toContain('/fa/services');
      }
      process.env.NEXT_PUBLIC_SITE_V2 = '';
      expect(localeSwitchTarget('/services', 'fa')).toBe('');
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2 = prev;
    }
  });

  it('has no FAQ of its own (no FAQPage) and no section of its own', () => {
    expect(page.faqs).toHaveLength(0);
    expect(page.sections).toHaveLength(0);
    expect(page.imageAlt).toMatch(/[؀-ۿ]/);
  });

  it('the Persian page redirects to English with the switch off, is noindex,follow with it on', async () => {
    vi.resetModules();
    const permanentRedirect = vi.fn((to: string) => {
      throw new Error(`NEXT_REDIRECT ${to}`);
    });
    vi.doMock('next/navigation', () => ({ notFound: vi.fn(), permanentRedirect, redirect: vi.fn() }));
    vi.doMock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
    vi.doMock('@/components/silk-road/SrServicesPage', () => ({ default: () => null }));
    vi.doMock('@/components/BookingCTA', () => ({ default: () => null }));
    vi.doMock('@/components/partners/PartnerBand', () => ({ default: () => null }));
    vi.doMock('@/routing', () => ({ Link: () => null }));
    const prev = process.env.NEXT_PUBLIC_SITE_V2;
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    try {
      const mod = await import('@/app/[locale]/(public)/services/page');
      await expect(mod.default({ params: Promise.resolve({ locale: 'fa' }) })).rejects.toThrow('NEXT_REDIRECT /en/services');
      expect(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) })).toEqual({});
      const en = await mod.generateMetadata({ params: Promise.resolve({ locale: 'en' }) });
      expect(JSON.stringify(en.title)).toContain('Services');
      process.env.NEXT_PUBLIC_SITE_V2 = '1';
      permanentRedirect.mockClear();
      await mod.default({ params: Promise.resolve({ locale: 'fa' }) });
      expect(permanentRedirect).not.toHaveBeenCalled();
      const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) });
      expect(JSON.stringify(meta)).toContain('/fa/services');
      expect(meta.robots).toMatchObject({ index: false, follow: true });
      expect(JSON.stringify(meta.alternates?.languages ?? {})).not.toContain('/en/services');
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2 = prev;
      vi.doUnmock('next/navigation');
    }
  });
});
