import { describe, expect, it } from 'vitest';
import { shellCopy } from '../shell';
import { ctaBand, ui } from '@/content/fa/silk-road';

const PERSIAN = /[؀-ۿ]/;

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('v2 shell copy', () => {
  it('has no Persian in the English shell', () => {
    for (const s of strings(shellCopy('en'))) expect(s, s).not.toMatch(PERSIAN);
  });

  it('keeps the approved Persian copy unchanged', () => {
    const fa = shellCopy('fa');
    expect(fa.ctaBand).toBe(ctaBand);
    expect(fa.ui.footerDisclaimer).toBe(ui.footerDisclaimer);
    expect(fa.dir).toBe('rtl');
    expect(fa.allDestinations?.href).toBe('/destinations');
  });

  it('links English only to pages that exist in English', () => {
    const en = shellCopy('en');
    // /en/destinations exists since 17 Dec 2026 (the route comparison).
    expect(en.allDestinations?.href).toBe('/destinations');
    expect(en.ctaBand.primary.href).toBe('/which-path');
    expect(en.ctaBand.secondary.href).toBe('/book-meeting');
  });

  it('names the company the way the site must (memory: company-entities)', () => {
    expect(shellCopy('en').ui.footerDisclaimer).toContain('VisaRoads Inc. is an Ashavid company');
  });
});
