// ============================================================================
// Component: components/silk-road/guide/SrGuideLayout.tsx
// Template 03 — the programme page — in website v2 (C04 Silk Road), from
// design/silk-road/specs/03-programme-page.md and the Stitch frame
// 03_c04_fa_desktop. Same props and same content as FaGuideLayout, which
// still renders when the v2 switch is off (FaPageLayout chooses).
//
// Order (live, unchanged): hero → afterHero → rail → facts → numbered stops
// with photographs between → eligibility / extra → FAQ → sources →
// downloads → videos → beforeClosing → closing. The SEO layer is identical:
// the same three JSON-LD blocks, one h1, the h2/h3/h4 outline, every word,
// every link (spec 03 §10).
//
// The live components inside the stops (Lead visuals, Detail, FaSteps,
// Timeline, Choice, Checklist, tables) read the route CSS variables, which
// RouteProvider fills from SR_ROUTE_THEME, and their font-estedad /
// font-vazir resolve to Vazirmatn here (variables remapped on the article).
// ============================================================================
import React from 'react';
import Image from 'next/image';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { faqJsonLd, breadcrumbJsonLd, faWebPageJsonLd, type FaPage } from '@/lib/fa/content';
import { RULES } from '@/lib/fa/programmes';
import { srFlagFor, SR_ROUTE_THEME, gallerySlot, ghostTarget, isClosed, offersSelfCheck, shortLabel, stampLabel } from '@/lib/silk-road/guide';
import { programmeLabels } from '@/content/fa/silk-road-labels';
import { RouteProvider, RouteRail } from '@/components/route/RouteProgress';
import type { FlagCode as RouteFlag } from '@/components/route/flags';
import Eligibility from '@/components/fa/Eligibility';
import SrGuideHero from './SrGuideHero';
import { compareKeyFor } from '@/lib/silk-road/destinations';
import { atlasDestinations } from '@/content/fa/silk-road';
import SrFactsBand from './SrFactsBand';
import SrStop, { stopModes } from './SrStop';
import SrGuideFaq from './SrGuideFaq';
import SrGuideTail from './SrGuideTail';
import { SR_ROUTE_LABELS as LABELS, navStatusFor } from './route-labels';
import { SR_GREY_REMAP } from './remap';
import SrGuideClosing from './SrGuideClosing';
import SrToolCard from '../tools/SrToolCard';
import { guideCard, requirementsIndex } from '@/lib/silk-road/tool-map';
import { checkRouteFor } from '@/lib/fa/tools-data';


export default function SrGuideLayout({
  page,
  trail,
  extra,
  afterHero,
  beforeClosing,
  widgets,
  overview,
}: {
  page: FaPage;
  /** Template 02 (country overview): the routes block after the facts; the hero ghost points to it. */
  overview?: { id: string; label: string; node: React.ReactNode };
  trail: { name: string; path: string }[];
  extra?: React.ReactNode;
  afterHero?: React.ReactNode;
  beforeClosing?: React.ReactNode;
  widgets?: Record<string, React.ReactNode>;
}) {
  const flag = srFlagFor(page.path);
  const gallery = page.gallery ?? [];
  const rule = RULES.find((r) => r.href === page.path);
  const stopped = isClosed(page.status);
  const navStatus = navStatusFor(page.path);
  const inactive =
    stopped && page.status
      ? { stamp: stampLabel(page.status, programmeLabels.stamp, navStatus), tone: page.status.tone as 'paused' | 'closed' }
      : undefined;
  const modes = stopModes(page, offersSelfCheck(page), !stopped, inactive);
  const stops = [
    ...page.sections.map((s, i) => ({ id: `s${i + 1}`, label: shortLabel(s.heading) })),
    ...(page.faqs.length > 0 ? [{ id: 'faq', label: 'سؤالات متداول' }] : []),
  ];
  const visual = page.sections.some((s) => s.lead || s.widget);
  // The guide's tool card (spec tools.md §6): after the requirements stop.
  const tool = guideCard(page.path);
  const toolAfter = tool ? requirementsIndex(page.sections.map((s) => s.heading)) : -1;
  const toolName = tool?.slug ? checkRouteFor(tool.slug)?.name : undefined;

  return (
    <article data-sr-guide="" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)] ${SR_GREY_REMAP}`}>
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(page.faqs), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />
      <RouteProvider stops={stops} flag={flag as RouteFlag | undefined} theme={SR_ROUTE_THEME} labels={LABELS}>
        <SrGuideHero page={page} trail={trail} flag={flag} ghost={overview ? overview.id : ghostTarget(page)} ghostLabel={overview?.label} navStatus={navStatus} />

        {afterHero}

        <RouteRail variant="silk" />

        {page.facts && <SrFactsBand facts={page.facts} visual={visual} compareKey={compareKeyFor(page.path, atlasDestinations)} />}

        {overview?.node}

        {page.sections.map((s, i) => {
          const shot = gallery.find((_, k) => gallerySlot(k, page.sections.length, gallery.length) === i + 1);
          return (
            <React.Fragment key={i}>
              <SrStop s={s} i={i} total={page.sections.length} mode={modes[i]} pagePath={page.path} widget={s.widget ? widgets?.[s.widget] : undefined} />
              {tool && i === toolAfter && (
                <div className="bg-sr-blush px-5 md:px-8 lg:px-[5.5%]">
                  <div className="mx-auto max-w-sr-programme py-2">
                    <SrToolCard target={tool} routeName={toolName} placement="guide" />
                  </div>
                </div>
              )}
              {shot && (
                // A breath between stops: the photograph, the scrim, the live line.
                <figure className="relative m-0 flex min-h-[300px] items-end overflow-hidden bg-sr-mulberry-deep text-white md:min-h-[340px]">
                  <Image src={`/fa/img/${shot.src}.webp`} alt={shot.alt} fill sizes="100vw" className="object-cover" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-sr-mulberry-deep/20 via-sr-mulberry-deep/60 to-sr-mulberry-deep/95" />
                  <figcaption className="relative mx-auto flex w-full max-w-sr-programme flex-wrap items-end justify-between gap-4 px-5 py-10 md:px-8 lg:px-[5.5%]">
                    <p className="max-w-[26ch] text-2xl font-black leading-[1.5] md:text-3xl md:leading-[1.5]">
                      ما وکیل مهاجرتی نیستیم — <span className="text-sr-saffron">شما را برای پذیرش آماده می‌کنیم.</span>
                    </p>
                    {shot.caption && <span className="max-w-[40ch] text-xs leading-[1.8] text-white/[0.78]">{shot.caption}</span>}
                  </figcaption>
                </figure>
              )}
            </React.Fragment>
          );
        })}

        {(rule || extra) && (
          <div className="bg-sr-blush px-5 py-14 md:px-8 lg:px-[5.5%]">
            <div className="mx-auto max-w-sr-programme space-y-14">
              {/* The live calculator, unchanged; its lime pass marks take the Silk saffron here. */}
              {rule && (
                <div className="text-sr-mulberry [&_.bg-\[\#CCFF00\]]:bg-sr-saffron">
                  <Eligibility only={rule.key} />
                </div>
              )}
              {extra}
            </div>
          </div>
        )}

        <SrGuideFaq page={page} visual={visual} />

        <SrGuideTail page={page} />

        {beforeClosing}

        <SrGuideClosing closing={page.closing} />
      </RouteProvider>
    </article>
  );
}
