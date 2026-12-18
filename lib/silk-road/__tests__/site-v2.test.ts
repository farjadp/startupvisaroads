import { describe, expect, it } from 'vitest';
import { bookMeetingAvailable, destinationsAvailable, faServicesAvailable, isSiteV2, siteV2For, siteV2Locales, siteV2ShellFor, siteV2TemplateFor, type SrTemplate } from '../site-v2';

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
    expect(siteV2ShellFor('en', {})).toBe(false);
    expect(siteV2ShellFor('en', { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: '' })).toBe(false);
  });

  it('gives a listed locale the shell, on its own', () => {
    const env = { NEXT_PUBLIC_SITE_V2_LOCALES: ' en , ar ' };
    expect(siteV2ShellFor('en', env)).toBe(true);
    expect(siteV2ShellFor('ar', env)).toBe(true);
    expect(siteV2ShellFor('fr', env)).toBe(false);
    expect(siteV2ShellFor('fa', env)).toBe(false);
  });

  it('never gives a listed locale the Persian page templates', () => {
    const env = { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: 'en' };
    expect(siteV2For('en', env)).toBe(false);
    expect(siteV2For('fa', env)).toBe(true);
    // /en/destinations is the English route comparison (17 Dec 2026), not the Persian template.
    expect(destinationsAvailable('en', env)).toBe(true);
    expect(faServicesAvailable('en', env)).toBe(false);
    expect(bookMeetingAvailable('en', env)).toBe(false);
  });

  it('keeps Persian on its own switch', () => {
    expect(siteV2ShellFor('fa', { NEXT_PUBLIC_SITE_V2_LOCALES: 'fa' })).toBe(false);
    expect(siteV2ShellFor('fa', { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: 'en' })).toBe(true);
    expect(siteV2Locales({ NEXT_PUBLIC_SITE_V2_LOCALES: 'fa,en' })).toEqual(['en']);
  });
});

describe('v2 templates per locale', () => {
  const on = { NEXT_PUBLIC_SITE_V2: '1', NEXT_PUBLIC_SITE_V2_LOCALES: 'en' };
  const guide = new Set<SrTemplate>(['guide']);
  it('follows the Persian switch in Persian', () => {
    expect(siteV2TemplateFor('fa', 'guide', on)).toBe(true);
    expect(siteV2TemplateFor('fa', 'guide', {})).toBe(false);
  });
  it('needs both the English shell and the template on the English list', () => {
    expect(siteV2TemplateFor('en', 'guide', on, guide)).toBe(true);
    expect(siteV2TemplateFor('en', 'home', on, guide)).toBe(false);
    expect(siteV2TemplateFor('en', 'guide', { NEXT_PUBLIC_SITE_V2: '1' }, guide)).toBe(false);
    expect(siteV2TemplateFor('en', 'guide', on, new Set())).toBe(false);
  });
  it('never applies to a locale with no templates', () => {
    expect(siteV2TemplateFor('ar', 'guide', { NEXT_PUBLIC_SITE_V2_LOCALES: 'ar' }, guide)).toBe(false);
  });
});
