import { describe, it, expect } from 'vitest';
import { RETIRED_ARTICLE_PATHS, retiredArticleTarget, unprefixedTarget } from '../legacy-redirects';

describe('unprefixedTarget', () => {
  it('sends a legacy unprefixed path to English permanently', () => {
    expect(unprefixedTarget('/blog/comprehensive-guide-to-starting-your-business-in-denmark')).toBe(
      '/en/blog/comprehensive-guide-to-starting-your-business-in-denmark',
    );
    expect(unprefixedTarget('/pnp/pei')).toBe('/en/pnp/pei');
    expect(unprefixedTarget('/country/finland')).toBe('/en/country/finland');
    expect(unprefixedTarget('/blog')).toBe('/en/blog');
  });

  it('leaves the root to locale detection', () => {
    expect(unprefixedTarget('/')).toBeNull();
    expect(unprefixedTarget('')).toBeNull();
  });

  it('never touches a path that already has a locale', () => {
    expect(unprefixedTarget('/en')).toBeNull();
    expect(unprefixedTarget('/en/blog/x')).toBeNull();
    expect(unprefixedTarget('/fa')).toBeNull();
    expect(unprefixedTarget('/fa/pnp/nova-scotia')).toBeNull();
    // Russian is served since 31 Dec 2026: /ru was sent to /en/ru before.
    expect(unprefixedTarget('/ru')).toBeNull();
    expect(unprefixedTarget('/ru/europe/spain')).toBeNull();
    expect(unprefixedTarget('/rules')).toBe('/en/rules');
  });

  it('does not mistake a path that merely starts with en or fa for a locale', () => {
    expect(unprefixedTarget('/entrepreneur')).toBe('/en/entrepreneur');
    expect(unprefixedTarget('/faq')).toBe('/en/faq');
  });

  it('leaves admin and the root-level metadata routes alone', () => {
    expect(unprefixedTarget('/admin')).toBeNull();
    expect(unprefixedTarget('/admin/login')).toBeNull();
    expect(unprefixedTarget('/icon')).toBeNull();
    expect(unprefixedTarget('/apple-icon')).toBeNull();
  });
});

describe('retiredArticleTarget', () => {
  it('takes both versions of the withdrawn settlement-funds article off the site', () => {
    const next = '/fa/europe/finland';
    expect(retiredArticleTarget('/fa/blog/startup-visa-settlement-funds-proof-from-iranian-account')).toBe(next);
    expect(retiredArticleTarget('/fa/blog/startup-visa-settlement-funds-iranian-bank-account-1')).toBe(next);
  });

  it('tolerates a trailing slash and ignores every other path', () => {
    expect(retiredArticleTarget('/fa/blog/startup-visa-settlement-funds-iranian-bank-account-1/')).toBe('/fa/europe/finland');
    expect(retiredArticleTarget('/fa/blog/startup-visa-proof-of-funds-denmark-finland-official')).toBeNull();
    expect(retiredArticleTarget('/en/blog/startup-visa-settlement-funds-iranian-bank-account-1')).toBeNull();
  });
});

describe('RETIRED_ARTICLE_PATHS', () => {
  it('lists exactly the withdrawn articles, so the sitemap can skip them', () => {
    expect(RETIRED_ARTICLE_PATHS.has('/fa/blog/startup-visa-settlement-funds-iranian-bank-account-1')).toBe(true);
    expect(RETIRED_ARTICLE_PATHS.has('/fa/blog/startup-visa-settlement-funds-proof-from-iranian-account')).toBe(true);
    expect(RETIRED_ARTICLE_PATHS.has('/fa/blog/startup-visa-settlement-funds-iranian-bank-account')).toBe(true);
    expect(RETIRED_ARTICLE_PATHS.has('/fa/blog/startup-visa-settlement-funds-proof-iranian-bank-account')).toBe(true);
    expect(RETIRED_ARTICLE_PATHS.has('/fa/blog/startup-visa-proof-of-funds-denmark-finland-official')).toBe(false);
  });
});

describe('retired Start-Up Visa guide', () => {
  it('sends the pre-pause June guide to the status page', () => {
    expect(retiredArticleTarget('/en/blog/comprehensive-guide-to-the-canada-startup-visa-requirements-processes-and-insights')).toBe('/en/startup-visa-canada');
  });
});

describe('enToFaTarget', () => {
  it('sends /en/webinar, the Persian meetup, to /fa/webinar', async () => {
    const { enToFaTarget } = await import('../legacy-redirects');
    expect(enToFaTarget('/en/webinar')).toBe('/fa/webinar');
    expect(enToFaTarget('/en/webinar/')).toBe('/fa/webinar');
    expect(enToFaTarget('/fa/webinar')).toBeNull();
    expect(enToFaTarget('/en/book-meeting')).toBeNull();
  });
});

describe('/idea-assessment, Persian only', () => {
  it('moves the English address to the Persian page and keeps the page in the v2 list', async () => {
    const { enToFaTarget } = await import('@/lib/legacy-redirects');
    const { FA_V2_ONLY, isFaPath, faTwinOf } = await import('@/lib/fa/paths');
    expect(enToFaTarget('/en/idea-assessment')).toBe('/fa/idea-assessment');
    expect(isFaPath('/idea-assessment')).toBe(true);
    expect(FA_V2_ONLY.has('/idea-assessment')).toBe(true);
    expect(faTwinOf('/idea-assessment', true)).toBeNull();
  });

  it('is linked from the v2 start panel and once from the footer list', async () => {
    const { IDEA_LINK, v2Nav, withIdeaLink } = await import('@/lib/silk-road/nav');
    const { NAV } = await import('@/lib/nav');
    expect(v2Nav(NAV.fa).start.links.filter((l) => l.href === IDEA_LINK.href)).toHaveLength(1);
    const once = withIdeaLink([{ href: '/mentorship', label: 'x' }], IDEA_LINK);
    expect(once.map((l) => l.href)).toEqual(['/mentorship', '/idea-assessment']);
    expect(withIdeaLink(once, IDEA_LINK)).toBe(once);
  });
});
