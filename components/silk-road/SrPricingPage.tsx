// ============================================================================
// Component: components/silk-road/SrPricingPage.tsx
// /fa/pricing in website v2 (C04 Silk Road, template 06). Same props and
// data as components/pricing/PricingPage.tsx: every word and amount comes
// from the admin document (resolveGroups / resolveCopy) or CHROME.fa; the
// instalment board and refund slips quote the route guides
// (lib/silk-road/instalments). Same section drop rules as the live page.
// JSON-LD stays in the route (byte-identical).
//
// locale="en" (/en/pricing, siteV2TemplateFor('en', 'pricing')): the same
// sections from the English admin copy and CHROME.en, English line spacing,
// the masthead arc mirrored. The live English page's two collage photos (and
// their alts) sit beside the payment heading. Since 25 Dec 2026 the English
// page has its own instalment board: the Denmark and Netherlands columns in
// English (content/en/pricing-board, translated from the Persian guides'
// sections, approved by Farjad), the same active-group gate, and links to the
// English guides that publish the same structure (Spain, Bulgaria, Estonia).
//
// Since 25 Dec 2026 the #routes section is a price list (SrPriceLedger,
// Farjad's option C) with the two repeated card lines shown once above it.
//
// Order (spec 06 §3): inset masthead + three-costs figure → #routes list →
// comparison → payment (admin line + board) → costs band (navy) → FAQ →
// final (navy). The shell adds SrCtaBand and the footer.
// ============================================================================
import React from 'react';
import { Check } from 'lucide-react';
import Reveal from '@/components/fa/motion/Reveal';
import PaymentTimeline from '@/components/pricing/PaymentTimeline';
import PricingFaq from '@/components/pricing/PricingFaq';
import { PartnerLink, PricingCta, Txt } from '@/components/pricing/Tracked';
import { CHROME, groupMeta } from '@/lib/pricing/chrome';
import { CURRENCY_NAME, ctaHref, formatAmount, type CopyView, type GroupView } from '@/lib/pricing/resolve';
import { ASSESSMENT_PATH } from '@/lib/pricing/defaults';
import { withLeadSource } from '@/lib/lead-source';
import { NAV } from '@/lib/nav';
import { BOARD_KEYS, instalmentRoutes, type InstalmentRoute } from '@/lib/silk-road/instalments';
import { pricingLabels as L } from '@/content/fa/silk-road-labels';
import { EN_BOARD_ROUTES, EN_COLUMN_IMAGE, EN_ROUTE_NAME, EN_SAME_STRUCTURE, pricingLabelsEn } from '@/content/en/pricing-board';
import SrMasthead from './SrMasthead';
import SrPriceLedger from './SrPriceLedger';
import { localeless } from '@/lib/silk-road/links';
import SrCostLayers from './SrCostLayers';
import SrSplitBand from './SrSplitBand';
import SrInstalmentBoard, { type BoardColumn } from './SrInstalmentBoard';
import SrTrackedLink from './SrTrackedLink';
import Image from 'next/image';
import type { PricingLocale } from '@/lib/pricing/types';
import { SR_LTR_LEADING } from './ltr-leading';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';
const SECTION = 'scroll-mt-24 px-5 py-[52px] md:px-8 md:py-16 lg:px-[5.5%]';
const WRAP = 'mx-auto max-w-sr-programme';
const H2 = 'text-[clamp(26px,3vw,36px)] font-black leading-[1.3] text-sr-mulberry [text-wrap:balance]';
const INTRO = 'mt-3 max-w-[62ch] text-[15.5px] leading-[1.9] text-sr-mulberry-ink';

/** The board's column photos: the live collage's licensed photos and their live alts. */
const COLUMN_IMAGE: Record<string, { src: string; alt: string }> = {
  denmark: { src: '/fa/img/denmark-2.webp', alt: 'پل و ساحل کپنهاگ هنگام غروب' },
  netherlands: { src: '/fa/img/netherlands-2.webp', alt: 'دوچرخه‌ها روی پلی در آمستردام' },
};

type NavNode = { href?: string; label?: string; [k: string]: unknown };

/** The live English page's collage photos and their alts (components/pricing/PricingPage.tsx). */
const EN_PHOTOS = [
  { src: '/fa/img/denmark-2.webp', alt: 'Copenhagen waterfront at dusk' },
  { src: '/fa/img/netherlands-2.webp', alt: 'Bicycles on a canal bridge in Amsterdam' },
];

/** A path's label as the site navigation writes it (e.g. «استونی», «قیمت‌ها»). */
function navLabel(path: string, locale: PricingLocale = 'fa'): string {
  let found = '';
  const walk = (n: unknown) => {
    if (found || !n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    const o = n as NavNode;
    if (o.href === path && typeof o.label === 'string') {
      found = o.label;
      return;
    }
    Object.values(o).forEach(walk);
  };
  walk(NAV[locale]);
  return found;
}

/** Route name: the admin group's guide label for that path, else the navigation's. */
function routeName(r: InstalmentRoute): string {
  return groupMeta(r.group, 'fa').guides.find((g) => g.href === r.guidePath)?.label || navLabel(r.guidePath);
}

export default function SrPricingPage({
  groups,
  copy,
  showDrafts,
  locale = 'fa',
}: {
  groups: GroupView[];
  copy: CopyView;
  showDrafts: boolean;
  locale?: PricingLocale;
}) {
  const en = locale === 'en';
  const chrome = CHROME[locale];
  const { tbdBanner, ...cardChrome } = chrome;
  const num = (n: number) => formatAmount(n, locale);
  const cmp = copy.comparison;

  // Board gate (spec 06 §5.1): only routes whose admin group is active.
  const active = new Set(groups.filter((g) => g.status === 'active').map((g) => g.key));
  const routes = instalmentRoutes(active);
  // English: the same gate on content/en/pricing-board's translated columns.
  const columns: BoardColumn[] = en
    ? EN_BOARD_ROUTES.filter((r) => active.has(r.group)).map((r) => ({
        route: r,
        name: EN_ROUTE_NAME[r.key],
        image: EN_COLUMN_IMAGE[r.key],
      }))
    : routes.filter((r) => BOARD_KEYS.includes(r.key)).map((r) => ({ route: r, name: routeName(r), image: COLUMN_IMAGE[r.key] }));
  const others: { name: string; href: string }[] = en
    ? EN_SAME_STRUCTURE.filter((r) => active.has(r.group))
    : routes.filter((r) => !BOARD_KEYS.includes(r.key)).map((r) => ({ name: routeName(r), href: `${r.guidePath}${r.anchor}` }));
  const BL = en ? pricingLabelsEn : L;
  const axis = columns[0]?.route;

  const pricing = navLabel('/pricing', locale);
  const extras = copy.extras.items;
  const half = Math.ceil(extras.length / 2);

  return (
    <div className={en ? `bg-white font-sr text-sr-mulberry-ink ${SR_LTR_LEADING}` : 'bg-white font-sr text-sr-mulberry-ink'}>
      {showDrafts && (
        <p className="border-b border-sr-line-light bg-sr-blush px-4 py-2 text-center text-sm font-bold text-sr-mulberry" role="note">
          {tbdBanner}
        </p>
      )}

      {/* 1. Masthead */}
      <SrMasthead
        variant="inset"
        crumbs={[{ label: en ? 'Home' : 'خانه', href: '/' }, { label: pricing }]}
        titleId="fa-pricing-heading"
        eyebrow={copy.hero.eyebrow || undefined}
        title={<Txt s={copy.hero.title} />}
        sub={copy.hero.lede || undefined}
        image={{ key: 'finland-3', alt: en ? 'Helsinki harbour at sunrise' : 'بندر هلسینکی هنگام طلوع' }}
        {...(en ? { mirror: true } : {})}
        actions={{
          // Locale-less: SrMasthead's link adds /fa itself (ctaHref's /fa/… doubled it, SEO gate 14 Dec 2026).
          primary: { label: copy.hero.cta, href: localeless(ctaHref(ASSESSMENT_PATH, 'hero', locale)) },
          secondary: { label: chrome.seeRoutes, href: '#routes' },
        }}
        meta={<SrCostLayers labels={chrome.layers} />}
      />

      {/* 2. Price cards */}
      <section id="routes" aria-labelledby="routes-heading" className={`${SECTION} bg-sr-blush-tint`}>
        <div className={WRAP}>
          <Reveal>
            <h2 id="routes-heading" className={H2}>
              <Txt s={copy.cards.title} />
            </h2>
            {copy.cards.intro && (
              <p className={INTRO}>
                <Txt s={copy.cards.intro} />
              </p>
            )}
          </Reveal>
          {/* The two lines every card used to repeat, once (Farjad, 25 Dec 2026). */}
          <ul className="mt-5 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-[13.5px] leading-[1.7] text-sr-mulberry">
            {[cardChrome.assessmentFirst, cardChrome.feeOnly].map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span className="mt-[0.55em] h-2 w-2 shrink-0 rounded-[2px] bg-sr-saffron" aria-hidden />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <SrPriceLedger
              locale={locale}
              chrome={cardChrome}
              rows={groups.map((g) => {
                const meta = groupMeta(g.key, locale);
                return {
                  g,
                  theme: meta.theme,
                  guides: meta.guides,
                  flag: meta.flag,
                  prices: g.prices.map((p) => ({ label: p.label, amount: p.amount ? num(p.amount) : null })),
                  currency: { name: CURRENCY_NAME[locale][g.currency], code: g.currency },
                };
              })}
            />
          </div>
        </div>
      </section>

      {/* 3. Comparison (only when approved rows exist, as live) */}
      {cmp.rows.length > 0 && cmp.typicalHeading && (
        <section aria-labelledby="compare-heading" className={`${SECTION} bg-white`}>
          <div className={WRAP}>
            <Reveal>
              <h2 id="compare-heading" className={H2}>
                <Txt s={cmp.title} />
              </h2>
              {cmp.intro && (
                <p className={INTRO}>
                  <Txt s={cmp.intro} />
                </p>
              )}
            </Reveal>
            <table className="mt-9 hidden w-full border-separate border-spacing-0 overflow-hidden rounded-sr-card border border-sr-line-light text-start md:table">
              <thead>
                <tr>
                  <th scope="col" className="w-2/5 border-b border-sr-line-light p-4 text-start" />
                  <th scope="col" className="border-b border-sr-line-light bg-sr-mulberry p-4 text-start text-lg font-black text-sr-saffron">
                    <Txt s={cmp.usHeading} />
                  </th>
                  <th scope="col" className="border-b border-sr-line-light p-4 text-start text-lg font-black text-sr-ink-muted">
                    <Txt s={cmp.typicalHeading} />
                  </th>
                </tr>
              </thead>
              <tbody>
                {cmp.rows.map((r, i) => (
                  <tr key={i} className="transition-colors duration-200 hover:bg-sr-blush-tint">
                    <th scope="row" className="border-b border-sr-line-light p-4 text-start font-bold text-sr-mulberry">
                      <Txt s={r.label} />
                    </th>
                    <td className="border-b border-sr-line-light bg-sr-blush p-4">
                      <span className="flex items-start gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-sr-gold-ink" aria-hidden />
                        <span>
                          <Txt s={r.us} />
                        </span>
                      </span>
                    </td>
                    <td className="border-b border-sr-line-light p-4 text-sr-ink-muted">
                      <Txt s={r.typical} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="mt-8 space-y-4 md:hidden">
              {cmp.rows.map((r, i) => (
                <li key={i} className="overflow-hidden rounded-sr-card border border-sr-line-light bg-white">
                  <p className="border-b border-sr-line-light p-4 font-bold text-sr-mulberry">
                    <Txt s={r.label} />
                  </p>
                  <dl className="grid grid-cols-2 text-sm">
                    <div className="border-e border-sr-line-light bg-sr-blush p-4">
                      <dt className="mb-1 font-bold text-sr-mulberry">
                        <Txt s={cmp.usHeading} />
                      </dt>
                      <dd>
                        <Txt s={r.us} />
                      </dd>
                    </div>
                    <div className="p-4">
                      <dt className="mb-1 font-bold text-sr-ink-muted">
                        <Txt s={cmp.typicalHeading} />
                      </dt>
                      <dd className="text-sr-ink-muted">
                        <Txt s={r.typical} />
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 4. Payment: the admin line, then the instalment board */}
      {(copy.payment.steps.length > 0 || columns.length > 0) && (
        <section id="payment" aria-labelledby="payment-heading" className={`${SECTION} bg-white`}>
          <div className={WRAP}>
            {en ? (
              <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_.7fr]">
                <Reveal>
                  {columns.length > 0 && <p className="mb-2 text-[13px] font-extrabold text-sr-gold-ink">{pricingLabelsEn.boardEyebrow}</p>}
                  <h2 id="payment-heading" className={H2}>
                    <Txt s={copy.payment.title} />
                  </h2>
                  {copy.payment.intro && (
                    <p className={INTRO}>
                      <Txt s={copy.payment.intro} />
                    </p>
                  )}
                </Reveal>
                <div className="grid grid-cols-2 gap-3">
                  {EN_PHOTOS.map((p) => (
                    <div key={p.src} className="relative h-36 overflow-hidden rounded-sr-card border border-sr-line-light md:h-44">
                      <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 18vw, 45vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Reveal>
                {columns.length > 0 && <p className="mb-2 text-[13px] font-extrabold text-sr-gold-ink">{L.boardEyebrow}</p>}
                <h2 id="payment-heading" className={H2}>
                  <Txt s={copy.payment.title} />
                </h2>
                {copy.payment.intro && (
                  <p className={INTRO}>
                    <Txt s={copy.payment.intro} />
                  </p>
                )}
              </Reveal>
            )}
            {copy.payment.steps.length > 0 && (
              <div className="mt-10">
                <PaymentTimeline skin="silk" steps={copy.payment.steps} numbers={copy.payment.steps.map((_, i) => num(i + 1))} locale={locale} />
              </div>
            )}
            {axis && (
              <div className="mt-14">
                <SrInstalmentBoard columns={columns} caption={axis.caption ?? ''} sub={axis.rule ?? ''} {...(en ? { locale } : {})} />
                {others.length > 0 && (
                  <div className="mt-6">
                    <p className="text-[13.5px] font-bold text-sr-mulberry">{BL.sameStructureLead}</p>
                    <ul className="mt-2 flex list-none flex-wrap gap-x-5 gap-y-1 p-0">
                      {others.map((r) => {
                        const name = r.name;
                        return (
                          <li key={r.href}>
                            <SrTrackedLink
                              href={r.href}
                              area="page"
                              className={`inline-flex min-h-11 items-center rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:decoration-2 ${focusNavy}`}
                            >
                              {BL.sameStructure(name)}
                            </SrTrackedLink>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <p className="mt-6 flex flex-wrap items-center gap-x-3 border-t border-dashed border-sr-line-light pt-5 text-[14px] leading-[1.8] text-sr-mulberry-ink">
                  <span>{BL.otherDestinations}</span>
                  <SrTrackedLink
                    href={withLeadSource('/contact', 'pricing', 'board')}
                    area="cta"
                    className={`inline-flex min-h-11 items-center rounded-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:decoration-2 ${focusNavy}`}
                  >
                    {BL.askTeam}
                  </SrTrackedLink>
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Costs billed apart from our fee (navy) */}
      {extras.length > 0 && (
        <SrSplitBand
          heading={copy.extras.title}
          headingId="extras-heading"
          {...(en ? { locale: 'en' as const } : {})}
          intro={copy.extras.intro || undefined}
          columns={[extras.slice(0, half), extras.slice(half)].map((list) => ({
            body: [],
            // Each item keeps its live h3 (heading parity with the live page).
            items: list.map((it) => (
              <React.Fragment key={it.title}>
                <h3 className="text-[17px] font-black leading-[1.5] text-white">
                  <Txt s={it.title} />
                </h3>
                <p className="mt-1">
                  <Txt s={it.body} />
                </p>
              </React.Fragment>
            )),
          }))}
          aside={
            <p className="rounded-sr-row border border-sr-saffron/50 bg-white/[0.06] px-4 py-3 text-sm leading-[1.85] text-sr-parchment">{chrome.feeOnly}</p>
          }
        />
      )}

      {/* 6. FAQ */}
      {copy.faq.items.length > 0 && (
        <section id="faq" aria-labelledby="faq-heading" className={`${SECTION} bg-sr-blush`}>
          <div className={`${WRAP} grid grid-cols-1 gap-10 lg:grid-cols-[.85fr_1.15fr]`}>
            <h2 id="faq-heading" className={H2}>
              <Txt s={copy.faq.title} />
            </h2>
            <PricingFaq variant="silk" items={copy.faq.items} locale={locale} />
          </div>
        </section>
      )}

      {/* 7. Final (navy; the gold SrCtaBand follows in the shell) */}
      <section aria-labelledby="final-heading" className={`${SECTION} bg-sr-mulberry text-white`}>
        <div className={`${WRAP} grid items-end gap-10 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-8">
            <h2 id="final-heading" className="text-[clamp(28px,3.6vw,44px)] font-black leading-[1.25] text-white [text-wrap:balance]">
              <Txt s={copy.final.title} />
            </h2>
            {copy.final.body && (
              <p className="mt-4 max-w-xl text-base leading-[1.9] text-white/85">
                <Txt s={copy.final.body} />
              </p>
            )}
            <div className="mt-7">
              <PricingCta href={ctaHref(ASSESSMENT_PATH, 'final', locale)} label={copy.final.cta} routeKey="final" locale={locale} variant="sr-gold" focus="srDark" />
            </div>
          </Reveal>
          <div className="border-t border-white/20 pt-6 text-sm lg:col-span-4 lg:border-t-0 lg:pt-0">
            <p className="mb-1 text-white/80">
              <Txt s={copy.final.partnerPrompt} />
            </p>
            <PartnerLink tone="sr" label={copy.final.partnerLink} locale={locale} arrow={chrome.partnerArrow} />
          </div>
        </div>
      </section>
    </div>
  );
}

