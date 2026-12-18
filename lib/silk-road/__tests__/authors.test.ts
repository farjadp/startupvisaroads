import { afterEach, describe, expect, it, vi } from 'vitest';
import { REVIEWER, REVIEW_LAG_DAYS } from '@/content/contact';
import { FA_AUTHORS, REVIEWER_SLUG, authorPath, faAuthor } from '@/content/fa/authors';
import { authorProfileJsonLd, authorUrl, reviewedBefore } from '@/lib/silk-road/authors';
import { REVIEWER_ID, isReviewed, reviewedPageJsonLd } from '@/lib/seo';

describe('template 15: author profiles', () => {
  it('has the reviewer, with her real details, and nobody invented', () => {
    expect(FA_AUTHORS.map((a) => a.slug)).toEqual([REVIEWER_SLUG]);
    const a = faAuthor(REVIEWER_SLUG)!;
    expect(a.name).toBe(REVIEWER.nameFa);
    expect(a.bio).toBe(REVIEWER.bioFa);
    expect(faAuthor('nobody')).toBeNull();
    expect(authorPath(a.slug)).toBe('/blog/author/roya-jahanbin');
  });

  afterEach(() => vi.unstubAllEnvs());

  it('ProfilePage → Person shares the @id articles use in reviewedBy', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_V2', '1');
    const ld = authorProfileJsonLd(faAuthor(REVIEWER_SLUG)!) as { '@type': string; mainEntity: Record<string, unknown> };
    expect(ld['@type']).toBe('ProfilePage');
    expect(ld.mainEntity['@type']).toBe('Person');
    expect(ld.mainEntity['@id']).toBe(REVIEWER_ID);
    expect(ld.mainEntity.url).toBe(authorUrl(REVIEWER_SLUG));
    expect(ld.mainEntity).not.toHaveProperty('worksFor');
    const page = reviewedPageJsonLd('https://visaroads.com/fa/blog/x', 'fa') as { reviewedBy: { '@id': string; url?: string } };
    expect(page.reviewedBy['@id']).toBe(REVIEWER_ID);
    expect(page.reviewedBy.url).toBe(authorUrl(REVIEWER_SLUG));
    expect((reviewedPageJsonLd('https://visaroads.com/en/blog/x', 'en') as { reviewedBy: { url?: string } }).reviewedBy.url).toBeUndefined();
  });

  it('points to no profile when v2 is off (the route is a 404 then)', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_V2', '');
    expect((reviewedPageJsonLd('https://visaroads.com/fa/blog/x', 'fa') as { reviewedBy: { url?: string } }).reviewedBy.url).toBeUndefined();
  });

  it('lists exactly the articles that show the reviewer (isReviewed)', () => {
    const now = new Date('2026-12-17T12:00:00Z');
    const cut = reviewedBefore(now);
    expect(now.getTime() - cut.getTime()).toBe(REVIEW_LAG_DAYS * 86_400_000);
    expect(isReviewed(cut, now)).toBe(true);
    expect(isReviewed(new Date(cut.getTime() + 1), now)).toBe(false);
  });
});
