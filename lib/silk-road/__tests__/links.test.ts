import { describe, it, expect } from 'vitest';
import { localeless } from '@/lib/silk-road/links';
import { ctaHref } from '@/lib/pricing/resolve';
import { ASSESSMENT_PATH } from '@/lib/pricing/defaults';

describe('localeless (no /fa/fa/… links in v2)', () => {
  it('drops one leading locale segment and keeps query and hash', () => {
    expect(localeless('/fa/which-path?from=pricing&route=hero')).toBe('/which-path?from=pricing&route=hero');
    expect(localeless('/en/book-meeting')).toBe('/book-meeting');
    expect(localeless('/fa')).toBe('/');
    expect(localeless('/fa?x=1')).toBe('/?x=1');
    expect(localeless('/fa#top')).toBe('/#top');
  });
  it('leaves other paths, anchors and external links alone', () => {
    expect(localeless('/which-path')).toBe('/which-path');
    expect(localeless('/faq')).toBe('/faq');
    expect(localeless('/family')).toBe('/family');
    expect(localeless('#assessment')).toBe('#assessment');
    expect(localeless('https://t.me/visaroads')).toBe('https://t.me/visaroads');
  });
  it('the /fa/pricing hero button resolves to /fa/which-path once', () => {
    const href = localeless(ctaHref(ASSESSMENT_PATH, 'hero', 'fa'));
    expect(href).toBe('/which-path?from=pricing&route=hero');
    expect(`/fa${href}`).not.toContain('/fa/fa/');
  });
});
