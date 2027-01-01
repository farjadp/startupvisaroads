import { describe, it, expect, vi } from 'vitest';
import { destinationsAvailable } from '@/lib/silk-road/site-v2';
import { FA_PATHS, FA_PAIRED, FA_V2_ONLY, FA_V2_OFF_TO_EN, isFaListed, isFaPath } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';

describe('/fa/destinations behind the v2 switch', () => {
  it('exists only in Persian with the switch on', () => {
    expect(destinationsAvailable('fa', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(destinationsAvailable('fa', { NEXT_PUBLIC_SITE_V2: '' })).toBe(false);
    expect(destinationsAvailable('fa', {})).toBe(false);
    // English: the route comparison, always (17 Dec 2026: /destinations → /en/destinations was a 404).
    expect(destinationsAvailable('en', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(destinationsAvailable('en', {})).toBe(true);
    expect(destinationsAvailable('de', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(false);
  });

  it('is a known Persian path (middleware lets it through), paired with /en/destinations, unlisted while off', () => {
    expect(isFaPath('/destinations')).toBe(true);
    expect((FA_PATHS as readonly string[]).includes('/destinations')).toBe(true);
    expect(FA_PAIRED['/destinations' as (typeof FA_PATHS)[number]]).toBe('/destinations');
    expect(FA_V2_ONLY.has('/destinations')).toBe(true);
    expect(isFaListed('/destinations', false)).toBe(false);
    expect(isFaListed('/destinations', true)).toBe(true);
    expect(isFaListed('/europe/denmark', false)).toBe(true);
  });

  it('with the switch off it 301s to /en/destinations, as production does; on, it is served', () => {
    expect(FA_V2_OFF_TO_EN.has('/destinations')).toBe(true);
    expect(faRedirectTarget('/fa/destinations', false)).toBe('/en/destinations');
    expect(faRedirectTarget('/fa/destinations/', false)).toBe('/en/destinations/');
    expect(faRedirectTarget('/fa/destinations', true)).toBeNull();
  });

  it('the page calls notFound() with the switch off', async () => {
    vi.resetModules();
    const notFound = vi.fn(() => {
      throw new Error('NEXT_NOT_FOUND');
    });
    vi.doMock('next/navigation', () => ({ notFound, permanentRedirect: vi.fn(), redirect: vi.fn() }));
    vi.doMock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
    vi.doMock('@/components/silk-road/destinations/SrDestinationsPage', () => ({ default: () => null, DESTINATIONS_PATH: '/destinations' }));
    vi.doMock('@/components/silk-road/destinations/SrDestinationsPageEn', () => ({ default: () => null }));
    vi.doMock('@/components/silk-road/destinations/SrDestinationsPageRu', () => ({ default: () => null }));
    const prev = process.env.NEXT_PUBLIC_SITE_V2;
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    try {
      const mod = await import('@/app/[locale]/(public)/destinations/page');
      await expect(mod.default({ params: Promise.resolve({ locale: 'fa' }) })).rejects.toThrow('NEXT_NOT_FOUND');
      expect(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) })).toEqual({});
      process.env.NEXT_PUBLIC_SITE_V2 = '1';
      notFound.mockClear();
      await mod.default({ params: Promise.resolve({ locale: 'fa' }) });
      expect(notFound).not.toHaveBeenCalled();
      const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) });
      expect(meta.title).toBeTruthy();
      // English is served whatever the Persian switch says.
      process.env.NEXT_PUBLIC_SITE_V2 = '';
      notFound.mockClear();
      await mod.default({ params: Promise.resolve({ locale: 'en' }) });
      expect(notFound).not.toHaveBeenCalled();
      const enMeta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'en' }) });
      expect(String((enMeta.title as { absolute: string }).absolute)).toContain('Startup visa destinations compared');
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2 = prev;
      vi.doUnmock('next/navigation');
    }
  });
});
