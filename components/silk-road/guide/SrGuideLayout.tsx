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
import { toPersianDigits as fa } from '@/lib/fa/format';
import { videosById } from '@/content/fa/videos';
import { flagFor, type FlagCode } from '@/lib/fa/flags';
import { RULES } from '@/lib/fa/programmes';
import { NAV } from '@/lib/nav';
import { SR_ROUTE_THEME, gallerySlot, ghostTarget, isClosed, offersSelfCheck, shortLabel, stampLabel } from '@/lib/silk-road/guide';
import { programmeLabels } from '@/content/fa/silk-road-labels';
import { RouteProvider, RouteRail, type RouteLabels } from '@/components/route/RouteProgress';
import type { FlagCode as RouteFlag } from '@/components/route/flags';
import { FaStop, FaTick } from '@/components/fa/FaRoute';
import { Detail } from '@/components/guide/visual';
import VideoRail from '@/components/fa/VideoRail';
import Eligibility from '@/components/fa/Eligibility';
import Downloads from '@/components/fa/motion/Downloads';
import SrGuideHero from './SrGuideHero';
import SrFactsBand from './SrFactsBand';
import SrStop, { stopModes } from './SrStop';
import SrFaqList from './SrFaqList';
import SrSources from './SrSources';
import SrGuideClosing from './SrGuideClosing';

const LABELS: Partial<RouteLabels> = {
  rail: 'پیشرفت شما در این راهنما',
  railTitle: 'با خواندن هر بخش، پرچم بالاتر می‌رود',
  routeComplete: 'مسیر کامل شد',
  flagRaised: 'پرچم بالا رفت؛ همه‌ی بخش‌ها را دیدید.',
  checkpoints: '{n} از {total} بخش',
  count: '{n} از {total}',
  digits: 'persian',
  font: 'font-sr',
};

/** The header's status tag for this route (lib/nav.ts), the stamp's first choice. */
function navStatusFor(path: string): string | undefined {
  for (const r of NAV.fa.regions) for (const l of r.links) if (l.href === path && l.status) return l.status;
  return undefined;
}

export default function SrGuideLayout({
  page,
  trail,
  extra,
  afterHero,
  beforeClosing,
  widgets,
}: {
  page: FaPage;
  trail: { name: string; path: string }[];
  extra?: React.ReactNode;
  afterHero?: React.ReactNode;
  beforeClosing?: React.ReactNode;
  widgets?: Record<string, React.ReactNode>;
}) {
  const flag = (flagFor(page.path) ?? (page.path.startsWith('/canada-startup-visa/') ? 'ca' : undefined)) as FlagCode | undefined;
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
  const groups = page.faqGroups ?? [{ heading: '', faqs: page.faqs }];
  const visual = page.sections.some((s) => s.lead || s.widget);
  const faqGroup = (g: (typeof groups)[number], gi: number) => (
    <div key={gi} id={g.heading ? `faq-${gi + 1}` : undefined} className="scroll-mt-[136px]">
      {g.heading && <h3 className="mb-3 text-sm font-extrabold text-sr-mulberry">{g.heading}</h3>}
      <SrFaqList items={g.faqs} idPrefix={`faq${gi + 1}`} headingLevel="h4" defaultOpen={gi === 0 ? 0 : null} />
    </div>
  );

  return (
    <article className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]">
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(page.faqs), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />
      <RouteProvider stops={stops} flag={flag as RouteFlag | undefined} theme={SR_ROUTE_THEME} labels={LABELS}>
        <SrGuideHero page={page} trail={trail} flag={flag} ghost={ghostTarget(page)} navStatus={navStatus} />

        {afterHero}

        <RouteRail variant="silk" />

        {page.facts && <SrFactsBand facts={page.facts} visual={visual} />}

        {page.sections.map((s, i) => {
          const shot = gallery.find((_, k) => gallerySlot(k, page.sections.length, gallery.length) === i + 1);
          return (
            <React.Fragment key={i}>
              <SrStop s={s} i={i} total={page.sections.length} mode={modes[i]} pagePath={page.path} widget={s.widget ? widgets?.[s.widget] : undefined} />
              {shot && (
                // A breath between stops: the photograph, the scrim, the live line.
                <figure className="relative m-0 flex min-h-[300px] items-end overflow-hidden bg-sr-mulberry-deep text-white md:min-h-[340px]">
                  <Image src={`/fa/img/${shot.src}.webp`} alt={shot.alt} fill sizes="100vw" className="object-cover" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-sr-mulberry-deep/25 to-sr-mulberry-deep/90" />
                  <figcaption className="relative mx-auto flex w-full max-w-sr-programme flex-wrap items-end justify-between gap-4 px-5 py-10 md:px-8 lg:px-[5.5%]">
                    <p className="max-w-[26ch] text-2xl font-black leading-[1.5] md:text-3xl">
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

        {page.faqs.length > 0 && (
          <FaStop id="faq" message="خواندید: سؤالات متداول" className="scroll-mt-[136px] border-b border-sr-line-light bg-white px-5 py-14 md:px-8 md:py-[72px] lg:px-[5.5%]">
            {/* .fi-faq-grid: the head on the start side, the questions beside it. */}
            <div className="mx-auto grid max-w-sr-programme grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
              <div className="grid h-fit grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 lg:sticky lg:top-[156px]">
                <span aria-hidden="true" className="row-span-3 mt-1 h-fit rounded-sr-row border border-sr-mulberry/20 bg-white px-2 py-1 text-xs font-black text-sr-mulberry">
                  {fa(String(page.sections.length + 1).padStart(2, '0'))}
                </span>
                <span className="text-xs font-extrabold text-sr-ink-muted">سؤال‌های پرتکرار</span>
                <h2 id="faq-q" className="text-[clamp(26px,3.4vw,42px)] font-black leading-[1.35] text-sr-mulberry">
                  سؤالات متداول
                </h2>
                <span className="inline-flex items-center gap-2 text-xs text-sr-ink-muted">
                  <FaTick id="faq" />
                  سؤال‌هایتان را باز کنید
                </span>
              </div>
              <div className="grid min-w-0 gap-10">
                {groups.slice(0, visual ? 1 : groups.length).map(faqGroup)}
                {visual && groups.length > 1 && (
                  <Detail lang="fa" label={`پرسش‌های بیشتر (${fa(groups.slice(1).reduce((n, g) => n + g.faqs.length, 0))})`} closeLabel="بستن این پرسش‌ها">
                    <div className="grid gap-10">{groups.slice(1).map((g, gi) => faqGroup(g, gi + 1))}</div>
                  </Detail>
                )}
              </div>
            </div>
          </FaStop>
        )}

        {page.sources && page.sources.length > 0 && <SrSources sources={page.sources} updated={page.updated} />}

        {page.downloads && page.downloads.length > 0 && (
          <div className="bg-sr-blush px-5 py-14 md:px-8 lg:px-[5.5%]">
            <div className="mx-auto max-w-sr-programme">
              <Downloads
                variant="silk"
                items={page.downloads}
                intro={page.downloadsIntro ?? 'گزارش‌ها و اینفوگرافیک‌هایی که این راهنما از آن‌ها ساخته شده — برای خواندن آفلاین و فرستادن برای هم‌بنیان‌گذارتان.'}
              />
            </div>
          </div>
        )}

        {page.videos && page.videos.length > 0 && (
          <div className="bg-white px-5 md:px-8 lg:px-[5.5%]">
            <div className="mx-auto max-w-sr-programme">
              <VideoRail variant="silk" videos={videosById(page.videos)} intro="توضیح ویدیویی همین مسیر، از زبان فرجاد — با جزئیاتی که در متن جا نمی‌گیرد." />
            </div>
          </div>
        )}

        {beforeClosing}

        <SrGuideClosing closing={page.closing} />
      </RouteProvider>
    </article>
  );
}
