import { describe, it, expect, vi } from 'vitest';
import { faServicesAvailable } from '@/lib/silk-road/site-v2';
import { FA_PATHS, FA_PAIRED, FA_V2_ONLY, faTwinOf, isFaListed, isFaPath, localeSwitchTarget } from '@/lib/fa/paths';
import { buildAlternates } from '@/lib/seo';
import { page } from '@/content/fa/services';

describe('/fa/services behind the v2 switch (spec 05 §1.2)', () => {
  it('exists only in Persian with the switch on', () => {
    expect(faServicesAvailable('fa', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(faServicesAvailable('fa', {})).toBe(false);
    expect(faServicesAvailable('en', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(false);
  });

  it('is a Persian path paired with /en/services, unlisted while off', () => {
    expect(isFaPath('/services')).toBe(true);
    expect((FA_PATHS as readonly string[]).includes('/services')).toBe(true);
    expect(FA_PAIRED['/services' as (typeof FA_PATHS)[number]]).toBe('/services');
    expect(FA_V2_ONLY.has('/services')).toBe(true);
    expect(isFaListed('/services', false)).toBe(false);
    expect(faTwinOf('/services', false)).toBeNull();
    expect(faTwinOf('/services', true)).toBe('/services');
    expect(faTwinOf('/mentorship', false)).toBe('/mentorship');
  });

  it('/en/services advertises the Persian twin only with the switch on', () => {
    const prev = process.env.NEXT_PUBLIC_SITE_V2;
    try {
      process.env.NEXT_PUBLIC_SITE_V2 = '';
      expect(JSON.stringify(buildAlternates('/services', 'en'))).not.toContain('/fa/services');
      expect(localeSwitchTarget('/services', 'fa')).toBe('');
      process.env.NEXT_PUBLIC_SITE_V2 = '1';
      expect(JSON.stringify(buildAlternates('/services', 'en'))).toContain('/fa/services');
      expect(localeSwitchTarget('/services', 'fa')).toBe('/services');
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2 = prev;
    }
  });

  it('builds its FAQ from six live questions and no section of its own', () => {
    expect(page.faqs).toHaveLength(6);
    expect(page.sections).toHaveLength(0);
    expect(page.imageAlt).toMatch(/[؀-ۿ]/);
  });

  it('the Persian page calls notFound() with the switch off; English is untouched', async () => {
    vi.resetModules();
    const notFound = vi.fn(() => {
      throw new Error('NEXT_NOT_FOUND');
    });
    vi.doMock('next/navigation', () => ({ notFound, permanentRedirect: vi.fn(), redirect: vi.fn() }));
    vi.doMock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
    vi.doMock('@/components/silk-road/SrServicesPage', () => ({ default: () => null }));
    vi.doMock('@/components/BookingCTA', () => ({ default: () => null }));
    vi.doMock('@/components/partners/PartnerBand', () => ({ default: () => null }));
    vi.doMock('@/routing', () => ({ Link: () => null }));
    const prev = process.env.NEXT_PUBLIC_SITE_V2;
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    try {
      const mod = await import('@/app/[locale]/(public)/services/page');
      await expect(mod.default({ params: Promise.resolve({ locale: 'fa' }) })).rejects.toThrow('NEXT_NOT_FOUND');
      expect(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) })).toEqual({});
      const en = await mod.generateMetadata({ params: Promise.resolve({ locale: 'en' }) });
      expect(JSON.stringify(en.title)).toContain('Services');
      process.env.NEXT_PUBLIC_SITE_V2 = '1';
      notFound.mockClear();
      await mod.default({ params: Promise.resolve({ locale: 'fa' }) });
      expect(notFound).not.toHaveBeenCalled();
      const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) });
      expect(JSON.stringify(meta)).toContain('/fa/services');
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2 = prev;
      vi.doUnmock('next/navigation');
    }
  });
});
