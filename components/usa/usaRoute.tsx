// ============================================================================
// components/usa/usaRoute.tsx
// One factory for every page of the US cluster, so each route file is three
// lines: it picks the Persian or English module by locale, renders the right
// layout, and appends the cluster link grid (plus the form on the assessment).
// A locale with no module is a 404 — the hub is /fa/usa and /en/country/usa.
// ============================================================================
import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faMeta, type FaPage } from '@/lib/fa/content';
import FaPageLayout from '@/components/fa/FaPageLayout';
import EnGuide from '@/components/guide/EnGuide';
import SrGuideLayout from '@/components/silk-road/guide/SrGuideLayout';
import UsaCluster from './UsaCluster';
import UsaAssessment from './UsaAssessment';
import SrUsaDesk from '@/components/silk-road/assessment/SrUsaDesk';
import SrUsaAssessmentPage from '@/components/silk-road/assessment/SrUsaAssessmentPage';
import { siteV2For, siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import UsaRoutesOverview from '@/components/silk-road/guide/UsaRoutesOverview';
import { specialistLabels } from '@/content/fa/silk-road-labels';

type Props = { params: Promise<{ locale: string }> };

const HUB = {
  fa: { name: 'آمریکا', path: '/usa' },
  en: { name: 'United States', path: '/country/usa' },
} as const;

export function usaRoute(opts: {
  fa?: FaPage;
  en?: FaPage;
  /** Russian (31 Dec 2026, wave 1): the English module translated (content/en/*.ru.ts). */
  ru?: FaPage;
  /** Breadcrumb label for this page, per locale. */
  name: { fa: string; en: string; ru?: string };
  withAssessment?: boolean;
}) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const page = locale === 'fa' ? opts.fa : locale === 'en' ? opts.en : locale === 'ru' ? opts.ru : undefined;
    if (!page) return {};
    return buildMetadata(locale === 'fa' ? faMeta(page, locale) : {
      locale,
      path: page.path,
      title: page.title,
      description: page.description,
      modifiedTime: page.updated,
    });
  }

  async function Page({ params }: Props) {
    const { locale } = await params;
    const page = locale === 'fa' ? opts.fa : locale === 'en' ? opts.en : locale === 'ru' ? opts.ru : undefined;
    if (!page) notFound();
    setRequestLocale(locale);
    // Russian: the English v2 guide template with Russian words. The US hub and the
    // cluster's other pages have no Russian version, so no hub crumb and no cluster grid.
    if (locale === 'ru') return <SrGuideLayout page={page} trail={[{ name: opts.name.ru ?? page.title, path: page.path }]} locale="ru" />;

    const lang = locale as 'fa' | 'en';
    const hub = HUB[lang];
    const trail = page.path === hub.path ? [hub] : [hub, { name: opts.name[lang], path: page.path }];
    // Website v2, template 02: on the hub the cluster becomes the route accordion (same links, same notes).
    const v2Hub = siteV2For(lang) && page.path === hub.path;
    const extra = (
      <>
        {/* Website v2, template 07: the Persian form in the Silk Road desk (same fields, action and verdict). */}
        {opts.withAssessment && (lang === 'fa' && siteV2For('fa') ? <SrUsaDesk /> : <UsaAssessment locale={lang} />)}
        {!v2Hub && <UsaCluster locale={lang} current={page.path} variant={siteV2TemplateFor(lang, 'guide') ? 'silk' : 'ink'} />}
      </>
    );
    const overview = v2Hub ? { id: 'routes', label: specialistLabels.country.seeRoutes, node: <UsaRoutesOverview current={page.path} /> } : undefined;

    // Website v2, template 07 B: the assessment page in the Silk Road look end to end.
    if (lang === 'fa' && opts.withAssessment && siteV2For('fa')) return <SrUsaAssessmentPage page={page} trail={trail} extra={extra} />;

    return lang === 'fa' ? (
      <FaPageLayout page={page} trail={trail} extra={extra} overview={overview} />
    ) : (
      <EnGuide page={page} trail={trail} extra={extra} />
    );
  }

  return { generateMetadata, Page };
}
