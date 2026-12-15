import { describe, expect, it } from 'vitest';
import { bookMeetingAvailable, destinationsAvailable, faServicesAvailable, isSiteV2, siteV2For, siteV2Locales } from '../site-v2';

describe('website v2 switch', () => {
  it('is off when unset, empty or anything but "1"', () => {
    expect(isSiteV2({})).toBe(false);
    expect(isSiteV2({ NEXT_PUBLIC_SITE_V2: '' })).toBe(false);
    expect(isSiteV2({ NEXT_PUBLIC_SITE_V2: 'true' })).toBe(false);
    expect(isSiteV2({ NEXT_PUBLIC_SITE_V2: '0' })).toBe(false);
  });

  it('is on only for "1"', () => {
    expect(isSiteV2({ NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
  });

  it('the Persian switch alone never applies to English', () => {
    expect(siteV2For('en', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(false);
    expect(siteV2For('fa', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(siteV2For('fa', {})).toBe(false);
  });
});

describe('website v2 switch per locale', () => {
  it('leaves English on the current design when the list is empty or unset', () => {
    expect(siteV2For('en', {})).toBe(false);
    expect(siteV2For('en', { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: '' })).toBe(false);
  });

  it('turns a listed locale on, on its own', () => {
    const env = { NEXT_PUBLIC_SITE_V2_LOCALES: ' en , ar ' };
    expect(siteV2For('en', env)).toBe(true);
    expect(siteV2For('ar', env)).toBe(true);
    expect(siteV2For('fr', env)).toBe(false);
    expect(siteV2For('fa', env)).toBe(false);
  });

  it('keeps Persian on its own switch', () => {
    expect(siteV2For('fa', { NEXT_PUBLIC_SITE_V2_LOCALES: 'fa' })).toBe(false);
    expect(siteV2For('fa', { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: 'en' })).toBe(true);
    expect(siteV2Locales({ NEXT_PUBLIC_SITE_V2_LOCALES: 'fa,en' })).toEqual(['en']);
  });

  it('keeps the Persian-only pages Persian when English is switched on', () => {
    const env = { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: 'en' };
    expect(destinationsAvailable('en', env)).toBe(false);
    expect(faServicesAvailable('en', env)).toBe(false);
    expect(bookMeetingAvailable('en', env)).toBe(false);
    expect(destinationsAvailable('fa', env)).toBe(true);
  });
});
