// ============================================================================
// components/silk-road/journal/articleRoute.tsx
// /fa/blog/[slug] with website v2 on (template 12). Called from
// app/[locale]/(public)/blog/[slug]/page.tsx after the live data work: the
// body there is already extracted, related-boxed and sanitised, and the
// JSON-LD array is built; both are passed through unchanged. Adds only
// read-only lookups: two related cards from the category's live archive
// query (getCategoryArchiveData) and the atlas guide the article itself
// links to (internalLinks). Nothing here reads cookies or headers (ISR).
// ============================================================================
import React from 'react';
import { getCategoryArchiveData } from '@/lib/blog';
import { faCategoryLabel } from '@/lib/fa/categories';
import { faDate, isoDate } from '@/lib/fa/format';
import { REVIEWER } from '@/content/contact';
import { REVIEWER_SLUG, authorPath } from '@/content/fa/authors';
import { appCardCopy } from '@/content/app-card';
import { ROUTES_V2 } from '@/lib/routes-v2';
import { SITE_URL } from '@/lib/seo';
import { buildAtlas } from '@/lib/silk-road/atlas';
import { normaliseBody } from '@/lib/silk-road/article-body';
import { repairArticleHtml } from '@/lib/autopilot/article-repair';
import { sanitizeHtml } from '@/lib/sanitize';
import { toolCardHtml, toolForArticle, withToolCard } from '@/lib/silk-road/tool-map';
import { checkRouteFor } from '@/lib/fa/tools-data';
import { toolCardCopy, toolsCommon } from '@/content/fa/tools';
import { toolCardText } from '@/components/silk-road/tools/SrToolCard';
import { enDate, guideFromLinks, pickRelated, toJournalArticle, type JournalArticle } from '@/lib/silk-road/journal';
import SrArticle from './SrArticle';
import { journalWords as w, journalWordsEn } from './ui';

type LiveArticle = {
  id: string;
  slug: string;
  title: string;
  coverImage: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: { slug: string; name: string } | null;
  tags: { id: string; name: string }[];
  internalLinks?: string | null;
};

export async function renderArticleV2({
  article,
  safeContent,
  structuredData,
  reviewed,
  quickFacts,
  readingTime,
  keyTakeaway,
  faqs,
  suv,
  service,
  relatedBoxSlug,
  locale = 'fa',
}: {
  article: LiveArticle;
  safeContent: string;
  structuredData: unknown[];
  reviewed: boolean;
  quickFacts: Record<string, string>;
  readingTime: string;
  keyTakeaway: string | null;
  faqs: { question: string; answer: string }[];
  suv: boolean;
  service: { path: string; title: string; desc: string };
  relatedBoxSlug: string | null;
  /** `en`: /en/blog/[slug] (siteV2TemplateFor('en', 'blog')). */
  locale?: 'fa' | 'en';
}): Promise<React.ReactElement> {
  // Render-time repairs of stored bodies (Key note label, empty links, raw
  // Markdown, redirected/dead links, brand slips); the database is not touched.
  // Re-sanitised: the repair builds HTML from article text.
  safeContent = sanitizeHtml(repairArticleHtml(safeContent, { locale }));
  if (locale === 'en') return renderEnglish({ article, safeContent, structuredData, reviewed, quickFacts, readingTime, keyTakeaway, faqs, suv, service });
  const normalised = normaliseBody(safeContent);
  const guide = guideFromLinks(article.internalLinks, buildAtlas());
  // The one inline tool card (spec tools.md §6): the guide's checker, else the category's tool, else the route map.
  const tool = toolForArticle({ guideHref: guide?.href, categorySlug: article.category?.slug });
  const toolText = toolCardText(tool, tool.slug ? checkRouteFor(tool.slug)?.name : undefined);
  const body = { ...normalised, html: withToolCard(normalised.html, toolCardHtml(tool, { eyebrow: `${toolCardCopy.eyebrow} · ${toolsCommon.minutes(2)} · ${toolsCommon.free}`, ...toolText })) };
  const category = article.category ? { slug: article.category.slug, label: faCategoryLabel(article.category.slug, article.category.name) } : null;

  let related: JournalArticle[] = [];
  if (article.category) {
    const shelf = await getCategoryArchiveData('fa', article.category.slug);
    related = pickRelated((shelf?.articles ?? []).map((r) => toJournalArticle(r)), [article.slug, ...(relatedBoxSlug ? [relatedBoxSlug] : [])]);
  }

  // The ledger: the safe quick facts only (reading time is in the byline; spec 12 §5g).
  const facts = ['level', 'suitableFor', 'actionability', 'keyBenefit', 'requirements']
    .filter((k) => quickFacts[k])
    .map((k) => ({ label: w.facts[k], value: quickFacts[k] }));

  return (
    <SrArticle
      article={{
        slug: article.slug,
        title: article.title,
        coverImage: article.coverImage,
        category,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
        date: faDate(article.createdAt),
        iso: isoDate(article.createdAt),
        updatedDate: faDate(article.updatedAt),
        updatedIso: isoDate(article.updatedAt),
        readingTime,
        keyTakeaway,
        tags: article.tags,
        faqs: faqs.map((f) => ({ q: f.question, a: f.answer })),
      }}
      body={body}
      structuredData={structuredData}
      reviewer={reviewed ? { name: REVIEWER.nameFa, role: REVIEWER.roleFa, bio: REVIEWER.bioFa, href: authorPath(REVIEWER_SLUG) } : null}
      facts={facts}
      suv={suv}
      service={service}
      related={related}
      guide={guide}
      canonicalUrl={`${SITE_URL}/fa/blog/${article.slug}`}
      appCard={appCardCopy('fa', ROUTES_V2.length, new Set(ROUTES_V2.map((r) => r.country)).size)}
    />
  );
}

/**
 * The English article. The live English page's body (normalised for the v2
 * look only: classes dropped, related box and tables marked; no text, link or
 * heading changed, the sources block left where the article puts it), its
 * byline, facts, FAQ, service, contact card, tags and JSON-LD. Persian-only
 * extras stay out: the inline tool card and the atlas guide link (Persian
 * copy and /fa targets) and the related cards (no English source; they would
 * add headings the live page does not have).
 */
function renderEnglish({
  article,
  safeContent,
  structuredData,
  reviewed,
  quickFacts,
  readingTime,
  keyTakeaway,
  faqs,
  suv,
  service,
}: {
  article: LiveArticle;
  safeContent: string;
  structuredData: unknown[];
  reviewed: boolean;
  quickFacts: Record<string, string>;
  readingTime: string;
  keyTakeaway: string | null;
  faqs: { question: string; answer: string }[];
  suv: boolean;
  service: { path: string; title: string; desc: string };
}): React.ReactElement {
  const words = journalWordsEn;
  const body = normaliseBody(safeContent, { locale: 'en' });
  // The live English card always opens with the reading time (so "Article Quick Facts" is always there).
  const facts = [
    { label: 'Reading Time', value: readingTime },
    ...['level', 'suitableFor', 'actionability', 'keyBenefit', 'requirements']
      .filter((k) => quickFacts[k])
      .map((k) => ({ label: words.facts[k], value: quickFacts[k] })),
  ];
  return (
    <SrArticle
      locale="en"
      article={{
        slug: article.slug,
        title: article.title,
        coverImage: article.coverImage,
        // The live English page prints the category's own name.
        category: article.category ? { slug: article.category.slug, label: article.category.name } : null,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
        date: enDate(article.createdAt, 'long'),
        iso: isoDate(article.createdAt),
        updatedDate: enDate(article.updatedAt, 'long'),
        updatedIso: isoDate(article.updatedAt),
        readingTime,
        keyTakeaway,
        tags: article.tags,
        faqs: faqs.map((f) => ({ q: f.question, a: f.answer })),
      }}
      body={body}
      structuredData={structuredData}
      reviewer={reviewed ? { name: REVIEWER.name, role: REVIEWER.role, bio: REVIEWER.bio } : null}
      facts={facts}
      suv={suv}
      service={service}
      related={[]}
      guide={null}
      canonicalUrl={`${SITE_URL}/en/blog/${article.slug}`}
      appCard={appCardCopy('en', ROUTES_V2.length, new Set(ROUTES_V2.map((r) => r.country)).size)}
    />
  );
}
