// ============================================================================
// lib/silk-road/contact-json-ld.ts
// /fa/contact v2 structured data (spec 22 §6): a ContactPage whose main
// entity is the site-wide Organization, plus the two-step breadcrumb. No
// second Organization, address or opening hours (the layout carries those).
// ============================================================================
import { webPageJsonLd, breadcrumbJsonLd, ORGANIZATION_ID, SITE_URL } from '@/lib/seo';
import { contact } from '@/content/fa/contact';

export function contactJsonLd() {
  const url = `${SITE_URL}/fa${contact.meta.path}`;
  return [
    { ...webPageJsonLd({ url, title: contact.meta.title, description: contact.meta.description, locale: 'fa' }), '@type': 'ContactPage', mainEntity: { '@id': ORGANIZATION_ID } },
    breadcrumbJsonLd([
      { name: 'خانه', url: `${SITE_URL}/fa` },
      { name: 'تماس', url },
    ]),
  ];
}
