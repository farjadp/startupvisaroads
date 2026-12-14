import { describe, it, expect, vi } from 'vitest';
import { bookMeetingAvailable } from '@/lib/silk-road/site-v2';
import { FA_PATHS, FA_PAIRED, FA_V2_ONLY, FA_V2_OFF_TO_EN, FA_NOINDEX, isFaListed, isFaPath } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';

describe('/fa/book-meeting behind the v2 switch (template 08)', () => {
  it('exists in Persian only with the switch on; English is unaffected', () => {
    expect(bookMeetingAvailable('fa', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(bookMeetingAvailable('fa', { NEXT_PUBLIC_SITE_V2: '' })).toBe(false);
    expect(bookMeetingAvailable('fa', {})).toBe(false);
  });

  it('is a known, paired, indexable Persian path, unlisted while off and 301ed to English as production does', () => {
    expect(isFaPath('/book-meeting')).toBe(true);
    expect((FA_PATHS as readonly string[]).includes('/book-meeting')).toBe(true);
    expect(FA_PAIRED['/book-meeting' as (typeof FA_PATHS)[number]]).toBe('/book-meeting');
    expect(FA_V2_ONLY.has('/book-meeting')).toBe(true);
    expect(FA_V2_OFF_TO_EN.has('/book-meeting')).toBe(true);
    expect(FA_NOINDEX.has('/book-meeting')).toBe(false);
    expect(isFaListed('/book-meeting', false)).toBe(false);
    expect(isFaListed('/book-meeting', true)).toBe(true);
    expect(faRedirectTarget('/fa/book-meeting', false)).toBe('/en/book-meeting');
    expect(faRedirectTarget('/fa/book-meeting/', false)).toBe('/en/book-meeting/');
    expect(faRedirectTarget('/fa/book-meeting', true)).toBeNull();
  });

  it('the Persian page (if the middleware is bypassed) 404s with the switch off and renders with it on; /en always renders', async () => {
    vi.resetModules();
    const notFound = vi.fn(() => {
      throw new Error('NEXT_NOT_FOUND');
    });
    vi.doMock('next/navigation', () => ({ notFound, permanentRedirect: vi.fn(), redirect: vi.fn() }));
    vi.doMock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
    // /fa renders per request (own booking reads runtime env); /en must stay static.
    const connection = vi.fn(async () => {});
    vi.doMock('next/server', () => ({ connection }));
    vi.doMock('@/navigation', () => ({ Link: () => null }));
    vi.doMock('@/components/silk-road/booking/SrBookMeeting', () => ({ default: () => null }));
    const prev = process.env.NEXT_PUBLIC_SITE_V2;
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    try {
      const mod = await import('@/app/[locale]/(public)/book-meeting/page');
      await expect(mod.default({ params: Promise.resolve({ locale: 'fa' }) })).rejects.toThrow('NEXT_NOT_FOUND');
      expect(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) })).toEqual({});
      expect(await mod.default({ params: Promise.resolve({ locale: 'en' }) })).toBeTruthy();
      expect(connection).not.toHaveBeenCalled();
      process.env.NEXT_PUBLIC_SITE_V2 = '1';
      notFound.mockClear();
      await mod.default({ params: Promise.resolve({ locale: 'fa' }) });
      expect(notFound).not.toHaveBeenCalled();
      expect(connection).toHaveBeenCalledTimes(1);
      await mod.default({ params: Promise.resolve({ locale: 'en' }) });
      expect(connection).toHaveBeenCalledTimes(1);
      const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) });
      expect(meta.title).toBeTruthy();
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2 = prev;
      vi.doUnmock('next/navigation');
      vi.doUnmock('next/server');
    }
  });
});
