import { describe, expect, it } from 'vitest';
import { isSiteV2, siteV2For } from '../site-v2';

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

  it('never applies to English', () => {
    expect(siteV2For('en', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(false);
    expect(siteV2For('fa', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(true);
    expect(siteV2For('fa', {})).toBe(false);
  });
});
