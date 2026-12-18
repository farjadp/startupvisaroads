// ============================================================================
// lib/silk-road/authors.ts
// Template 15 (author profile): the profile's JSON-LD and the reviewed-article
// cut-off. The Person keeps REVIEWER_ID, the @id articles already use in
// reviewedBy, so search engines join the profile to every reviewed article.
// ============================================================================
import { REVIEWER_ID, SITE_URL, WEBSITE_ID, schemaLanguage } from '@/lib/seo';
import { REVIEW_LAG_DAYS } from '@/content/contact';
import { authorPath, type FaAuthor } from '@/content/fa/authors';

export const authorUrl = (slug: string) => `${SITE_URL}/fa${authorPath(slug)}`;

/** The newest createdAt an article may have and still carry the review (isReviewed). */
export function reviewedBefore(now: Date = new Date()): Date {
  return new Date(now.getTime() - REVIEW_LAG_DAYS * 86_400_000);
}

/** ProfilePage whose mainEntity is the Person (spec 15-20 §SEO). */
export function authorProfileJsonLd(a: FaAuthor) {
  const url = authorUrl(a.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${url}#profile`,
    url,
    name: `${a.name}، ${a.role}`,
    inLanguage: schemaLanguage('fa'),
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'Person',
      '@id': REVIEWER_ID,
      name: a.name,
      alternateName: a.latinName,
      jobTitle: a.role,
      description: a.bio,
      url,
    },
  };
}
