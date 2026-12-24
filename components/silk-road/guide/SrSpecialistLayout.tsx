// ============================================================================
// Component: components/silk-road/guide/SrSpecialistLayout.tsx
// Website v2 (C04 Silk Road), template 04: the specialist guide (spec
// design/silk-road/specs/04-specialist-guide.md). One topic, read through:
// a short masthead, the live status as a gold notice, the sticky section bar
// (the route rail of this template), comparison cards for the page's facts,
// then the live sections as stops with their widgets, FAQ, sources, the
// next links and the closing.
//
// Routes (lib/silk-road/specialist.ts › SPECIALIST_PATHS): the three Canada
// SUV sub-pages (cost, requirements, designated organisations) and the three
// US guides (why petitions fail, O-1A/EB-1A/NIW, founder readiness).
// SEO layer unchanged: the same three JSON-LD blocks, the one h1, every
// section, FAQ, source and link of the live page; the FAQ ids and question
// level follow the live layout of each page (guide or simple).
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { faqJsonLd, breadcrumbJsonLd, faWebPageJsonLd, type FaPage } from '@/lib/fa/content';
import { faDate } from '@/lib/fa/format';
import { RULES } from '@/lib/fa/programmes';
import { IRCC_FEES, IRCC_FEES_READ, IRCC_FEES_SOURCE, SUV_ORGS, SUV_SETTLEMENT_FUNDS, SUV_SETTLEMENT_FUNDS_EXTRA_PER_PERSON, SUV_SETTLEMENT_FUNDS_UPDATED, SUV_SOURCES } from '@/lib/canada-suv';
import { isCostList, numberedHeading, splitCostItem, widgetFor } from '@/lib/silk-road/specialist';
import { srFlagFor, SR_ROUTE_THEME, isClosed, midGuideIndex, shortLabel, stampLabel } from '@/lib/silk-road/guide';
import { programmeLabels, specialistLabels } from '@/content/fa/silk-road-labels';
import { RouteProvider } from '@/components/route/RouteProgress';
import type { FlagCode as RouteFlag } from '@/components/route/flags';
import Eligibility from '@/components/fa/Eligibility';
import { Link } from '@/navigation';
import SrMasthead from './SrMasthead';
import SrStatusNotice from './SrStatusNotice';
import SrSectionNav from './SrSectionNav';
import SrStop, { type StopMode } from './SrStop';
import SrGuideFaq from './SrGuideFaq';
import SrGuideTail from './SrGuideTail';
import SrMidGuideCta from './SrMidGuideCta';
import SrGuideClosing from './SrGuideClosing';
import SrFeeEstimator from './SrFeeEstimator';
import SrFundsBand from './SrFundsBand';
import SrCostList from './SrCostList';
import SrComparisonCards, { type SrCard } from './SrComparisonCards';
import { SR_ROUTE_LABELS as LABELS, navStatusFor } from './route-labels';
import { SR_GREY_REMAP } from './remap';
import SrToolCard from '../tools/SrToolCard';
import { guideCard, requirementsIndex } from '@/lib/silk-road/tool-map';
import { checkRouteFor } from '@/lib/fa/tools-data';

/** Guides of the cluster that a fact code points to (live routes only). */
const FACT_LINKS: Record<string, string> = { 'O-1A': '/usa/o-1a', 'EB-2 NIW': '/usa-eb2-niw' };

/** The Canada SUV family, for the next links (live trail names). */
const CSV_FAMILY = [
  { name: 'ویزای استارتاپ کانادا', path: '/canada-startup-visa' },
  { name: 'شرایط و مدارک', path: '/canada-startup-visa/requirements' },
  { name: 'هزینه‌ها', path: '/canada-startup-visa/cost' },
  { name: 'سازمان‌های تأییدشده', path: '/canada-startup-visa/designated-organizations' },
];

const Money = ({ n }: { n: number }) => (
  <span className="mb-1 block font-sr-num text-[28px] font-semibold leading-none text-sr-mulberry">
    <bdi dir="ltr">
      {n.toLocaleString('en-US')} <span className="text-sm font-bold text-sr-ink-muted">CAD</span>
    </bdi>
  </span>
);

/** The three kinds of designated organisation, from the section's own bullets (spec 04 §5.7). */
function doCards(bullets: string[]): SrCard[] {
  const figures = [null, SUV_ORGS.angelMinimum, SUV_ORGS.ventureCapitalMinimum];
  return bullets.map((b, k) => {
    const split = splitCostItem(b);
    const f = figures[k];
    return { code: split?.label ?? b, note: split?.text, figure: f ? <Money n={f} /> : undefined };
  });
}

export default function SrSpecialistLayout({
  page,
  trail,
  extra,
  simple,
}: {
  page: FaPage;
  trail: { name: string; path: string }[];
  extra?: React.ReactNode;
  /** The page's live layout was the simple one (no byline; FAQ ids faq0-…, h3 questions). */
  simple: boolean;
}) {
  const flag = srFlagFor(page.path);
  // A sub-page shares its hub's menu status («متوقف» for the Canada SUV family).
  const navStatus = navStatusFor(page.path) ?? (trail.length > 1 ? navStatusFor(trail[0].path) : undefined);
  const rule = RULES.find((r) => r.href === page.path);
  const stopped = isClosed(page.status);
  const inactive =
    stopped && page.status ? { stamp: stampLabel(page.status, programmeLabels.stamp, navStatus), tone: page.status.tone as 'paused' | 'closed' } : undefined;
  const mode: StopMode = { check: null, manuscript: false, inactive };
  const stops = [
    ...page.sections.map((s, i) => ({ id: `s${i + 1}`, label: shortLabel(s.heading) })),
    ...(page.faqs.length > 0 ? [{ id: 'faq', label: 'سؤالات متداول' }] : []),
  ];
  const csv = page.path.startsWith('/canada-startup-visa/');
  // The guide's tool card (spec tools.md §6), as on template 03: after the requirements stop.
  const tool = guideCard(page.path);
  const toolAfter = tool ? requirementsIndex(page.sections.map((s) => s.heading)) : -1;
  const toolName = tool?.slug ? checkRouteFor(tool.slug)?.name : undefined;
  const cards: SrCard[] | null = page.facts
    ? page.facts.map((f) => ({ code: f.label, value: f.value, note: f.note, href: FACT_LINKS[f.label] }))
    : null;

  const widget = (n: number): React.ReactNode => {
    const w = widgetFor(page.path, n);
    const s = page.sections[n - 1];
    if (w === 'fee-estimator') {
      // The two live lines the receipt does not add: medical exam and work permit.
      const outside = (s.bullets ?? []).filter((b) => /پزشکی|مجوز کار/.test(b));
      return (
        <SrFeeEstimator
          fees={IRCC_FEES}
          source={IRCC_FEES_SOURCE}
          readOn={faDate(IRCC_FEES_READ)}
          stamp={inactive?.tone === 'paused' ? inactive.stamp : undefined}
          outside={outside}
        />
      );
    }
    if (w === 'funds') {
      return (
        <SrFundsBand
          table={SUV_SETTLEMENT_FUNDS}
          extraEach={SUV_SETTLEMENT_FUNDS_EXTRA_PER_PERSON}
          updated={faDate(SUV_SETTLEMENT_FUNDS_UPDATED)}
          source={SUV_SOURCES.eligibility}
        />
      );
    }
    return undefined;
  };

  const bulletList = (n: number): ((b: string[]) => React.ReactNode) | undefined => {
    if (isCostList(page.path, n)) return (b) => <SrCostList items={b} />;
    if (widgetFor(page.path, n) === 'do-types') return (b) => <SrComparisonCards cards={doCards(b)} label={specialistLabels.compare.region} cols={3} />;
    return undefined;
  };

  return (
    <article data-sr-guide="" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)] ${SR_GREY_REMAP}`}>
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(page.faqs), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />
      <RouteProvider stops={stops} flag={flag as RouteFlag | undefined} theme={SR_ROUTE_THEME} labels={LABELS}>
        {/* No data-sr-overhero: the header stays opaque and <main> already clears it (pt-20). */}
        <SrMasthead page={page} trail={trail} flag={flag} navStatus={navStatus} byline={!simple} />

        {page.status && <SrStatusNotice status={page.status} />}

        <SrSectionNav />

        {cards && (
          <div className="bg-sr-blush px-5 pb-4 pt-12 md:px-8 lg:px-[5.5%]">
            <div className="mx-auto max-w-sr-programme">
              {/* The simple layout's FactsPanel carried this heading (sr-only); kept for parity. */}
              {simple && <h2 className="sr-only">اعداد کلیدی این مسیر</h2>}
              <SrComparisonCards cards={cards} />
              <p className="mt-4 text-xs leading-[1.85] text-sr-ink-muted">ارقام به تاریخ بازبینی این صفحه است و مرجع رسمی هر برنامه ممکن است آن‌ها را تغییر دهد.</p>
            </div>
          </div>
        )}

        {page.sections.map((s, i) => (
          <React.Fragment key={i}>
            <SrStop
              s={s}
              i={i}
              total={page.sections.length}
              mode={mode}
              pagePath={page.path}
              widget={widget(i + 1)}
              counter={!numberedHeading(s.heading)}
              bulletList={bulletList(i + 1)}
            />
            {tool && i === toolAfter && (
              <div className="bg-sr-blush px-5 md:px-8 lg:px-[5.5%]">
                <div className="mx-auto max-w-sr-programme py-2">
                  <SrToolCard target={tool} routeName={toolName} placement="guide" />
                </div>
              </div>
            )}
            {i === midGuideIndex(page.sections.length) && <SrMidGuideCta path={page.path} />}
          </React.Fragment>
        ))}

        {(rule || extra) && (
          <div className="bg-sr-blush px-5 py-14 md:px-8 lg:px-[5.5%]">
            <div className="mx-auto max-w-sr-programme space-y-14">
              {rule && (
                <div className="text-sr-mulberry [&_.bg-\[\#CCFF00\]]:bg-sr-saffron">
                  <Eligibility only={rule.key} />
                </div>
              )}
              {extra}
            </div>
          </div>
        )}

        <SrGuideFaq
          page={page}
          visual={false}
          {...(simple ? { idPrefix: (gi: number) => `faq${gi}`, questionLevel: 'h3' as const } : {})}
        />

        <SrGuideTail page={page} />

        {csv && (
          <nav aria-label={specialistLabels.next.csv} className="border-t border-sr-line-light bg-white px-5 py-8 md:px-8 lg:px-[5.5%]">
            <ul className="mx-auto flex max-w-sr-programme flex-wrap gap-2">
              {CSV_FAMILY.filter((f) => f.path !== page.path).map((f) => (
                <li key={f.path}>
                  <Link
                    href={f.path}
                    className="inline-flex min-h-11 items-center rounded-full border border-sr-line-light bg-sr-blush-tint px-5 text-sm font-bold text-sr-mulberry transition-colors duration-150 hover:border-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <SrGuideClosing closing={page.closing} />
      </RouteProvider>
    </article>
  );
}
