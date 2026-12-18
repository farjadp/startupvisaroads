// ============================================================================
// lib/silk-road/legal.ts
// Types and helpers for the Persian legal pages (template 24): /fa/privacy
// and /fa/terms. The text lives in content/fa/legal.ts; components render it
// as stored and never rewrite it.
//
// Publishing rule (decided 17 Dec 2026, Farjad: «یه متن کامل و دقیق بنویس و
// منتشر کن. میدم به وکیل بعدا ببینه»): a document is publishable when it is
// complete and dated. `reviewedBy` stays null until the lawyer's pass, and
// the page says so in its status bar; it does not block publication.
// ============================================================================
import { SITE_URL, ORGANIZATION_ID } from '@/lib/seo';

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  /** Label → value rows (e.g. a cookie or processor table). */
  | { type: 'rows'; caption: string; head: [string, string, string]; rows: [string, string, string][] }
  /** The service-scope table: what we do / what we do not do. */
  | { type: 'scope'; caption: string; doHead: string; dontHead: string; do: string[]; dont: string[] };

export type LegalSection = {
  /** Stable Latin slug; never changes once published. */
  id: string;
  /** As shown, Persian digits («۳»). */
  number: string;
  heading: string;
  blocks: LegalBlock[];
  children?: LegalSection[];
};

export type LegalDocKey = 'privacy' | 'terms';

export type LegalDoc = {
  key: LegalDocKey;
  /** Locale-less path: '/privacy' | '/terms'. */
  path: string;
  title: string;
  /** Short label for the document switcher. */
  short: string;
  description: string;
  /** ISO dates. */
  effective: string;
  updated: string;
  version: string;
  /** Null until a lawyer has reviewed the text. */
  reviewedBy: string | null;
  intro: string[];
  sections: LegalSection[];
  enTwin: string;
};

export function isPublishable(doc: LegalDoc): boolean {
  return Boolean(doc.title && doc.effective && doc.updated && doc.sections.length > 0 && doc.updated >= doc.effective);
}

/** Every id in the document (sections and sub-clauses), in order. */
export function allIds(doc: LegalDoc): string[] {
  const out: string[] = [];
  const walk = (s: LegalSection[]) => {
    for (const x of s) {
      out.push(x.id);
      if (x.children) walk(x.children);
    }
  };
  walk(doc.sections);
  return out;
}

export function tocItems(doc: LegalDoc): { id: string; text: string }[] {
  return doc.sections.map((s) => ({ id: s.id, text: `${s.number}. ${s.heading}` }));
}

export function legalJsonLd(doc: LegalDoc) {
  const url = `${SITE_URL}/fa${doc.path}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: doc.title,
      description: doc.description,
      inLanguage: 'fa-IR',
      datePublished: doc.effective,
      dateModified: doc.updated,
      publisher: { '@id': ORGANIZATION_ID },
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/fa` },
        { '@type': 'ListItem', position: 2, name: doc.short, item: url },
      ],
    },
  ];
}
