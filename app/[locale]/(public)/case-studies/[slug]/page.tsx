// ============================================================================
// app/[locale]/(public)/case-studies/[slug]/page.tsx
// One case study (spec §3, §7, §9). Published here -> CaseView. Published only
// in the other locale (or replaced after a withdrawal) -> 301 there. Else 404.
// hreflang is emitted only when both rows of the en/fa group are published.
// ============================================================================
import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import prisma from '@/lib/prisma';
import JsonLd from '@/components/JsonLd';
import CaseView from '@/components/case-studies/CaseView';
import SrCaseView from '@/components/silk-road/cases/SrCaseView';
import { siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import { SR_LTR_LEADING } from '@/components/silk-road/ltr-leading';
import { buildMetadata, clampDescription, faqJsonLd } from '@/lib/seo';
import { findRedirectTarget, getPair, getPublished, listPublished, type CaseLocale } from '@/lib/case-studies/public';
import { caseAlternates, caseArticleJsonLd, caseBreadcrumbJsonLd, caseReviewedPageJsonLd } from '@/lib/case-studies/seo';

// ISR: crawlers get a cached page instead of a 1.5–15 s render under load.
// Publishing and withdrawing do not call revalidatePath (and on Cloud Run it
// would reach one instance only), so a withdrawal disappears within this
// window, not on the next hit. Slugs render on first visit, none at build
// (the Docker build has no database).
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

type Args = { params: Promise<{ locale: string; slug: string }> };
const asLocale = (l: string): CaseLocale => (l === 'fa' ? 'fa' : 'en');

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  const c = await getPublished(locale, slug);
  if (!c) return { title: 'Not Found', robots: { index: false, follow: false } };

  const pair = await getPair(c.groupKey);
  const base = buildMetadata({
    title: c.title,
    description: clampDescription(c.excerpt || c.keyTakeaway || c.title),
    path: `/case-studies/${c.slug}`,
    locale,
    type: 'article',
    publishedTime: c.publishedAt.toISOString(),
    modifiedTime: c.updatedAt.toISOString(),
    // Sample rows exist only outside production; never let them be indexed.
    noindex: c.sample,
  });
  return { ...base, alternates: caseAlternates(locale, c.slug, pair) };
}

export default async function CaseStudyPage({ params }: Args) {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  setRequestLocale(raw);

  const c = await getPublished(locale, slug);
  if (!c) {
    const target = await findRedirectTarget(locale, slug);
    if (target) permanentRedirect(target);
    // Both lookups return null on a database error. Under ISR a 404 rendered
    // then would replace a good cached page for the whole window; throwing
    // instead keeps serving the stale copy until the database answers.
    await prisma.$queryRaw`SELECT 1`;
    notFound();
  }

  // v2 only: other cases on the same route (one indexed read, fails soft to []). Persian only: the English v2 page has no related row.
  const v2 = siteV2TemplateFor(locale, 'cases');
  const related = v2 && locale === 'fa' ? (await listPublished({ locale, route: c.route })).filter((r) => r.slug !== c.slug).slice(0, 3) : [];

  return (
    <>
      <JsonLd
        data={[
          caseArticleJsonLd({
            locale,
            slug: c.slug,
            title: c.title,
            description: c.excerpt || c.keyTakeaway || c.title,
            citation: c.citation,
            officialUrl: c.officialUrl,
            decisionDate: c.decisionDate,
            court: c.court,
            publishedAt: c.publishedAt,
            updatedAt: c.updatedAt,
          }),
          caseReviewedPageJsonLd(locale, c.slug, c.publishedAt),
          caseBreadcrumbJsonLd(locale, c.slug, c.title),
          faqJsonLd(c.faq, locale),
        ]}
      />
      {v2 ? (
        locale === 'en' ? (
          <div className={SR_LTR_LEADING}>
            <SrCaseView c={c} related={related} />
          </div>
        ) : (
          <SrCaseView c={c} related={related} />
        )
      ) : (
        <CaseView c={c} />
      )}
    </>
  );
}
