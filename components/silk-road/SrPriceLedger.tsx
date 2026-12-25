'use client';

// ============================================================================
// Component: components/silk-road/SrPriceLedger.tsx
// /en/pricing and /fa/pricing in website v2: the route groups as a price list
// (Farjad's pick, option C, 25 Dec 2026), replacing the grid of tall cards.
// One row per group: photo, title, summary, note, the first price, the CTA
// and a Details toggle. A row opens in place to show the other tiers,
// Included, Billed separately, the duration and payment milestones, the
// mandatory legal line and the route guides. Every word and number comes from
// the admin document (GroupView) or CHROME, as on PriceCard; the closed panel
// stays in the server HTML (`hidden`), so search and the parity tests still
// read it.
// ============================================================================
import React, { useId, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Check, Clock, Info, Minus, Plus } from 'lucide-react';
import { Link } from '@/navigation';
import type { GroupView } from '@/lib/pricing/resolve';
import type { RouteTheme } from '@/components/route/RouteProgress';
import { CANADA_KEYS, legalLine, type CardChrome } from '@/lib/pricing/chrome';
import { TBD } from '@/lib/pricing/types';
import { FLAGS, FlagShapes, type FlagCode } from '@/components/route/flags';
import { PricingCta, Txt } from '@/components/pricing/Tracked';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const H4 = 'mb-2 text-[12px] font-extrabold uppercase tracking-[0.04em] text-sr-gold-ink';

export type LedgerRow = {
  g: GroupView;
  theme: RouteTheme;
  guides: { label: string; href: string }[];
  flag?: FlagCode;
  /** Pre-formatted on the server; null amount = TBD, dev only. */
  prices: { label: string; amount: string | null }[];
  currency: { name: string; code: string };
};

function Row({ row, locale, chrome }: { row: LedgerRow; locale: string; chrome: CardChrome }) {
  const { g, theme, guides, flag, prices, currency } = row;
  const isRtl = locale === 'fa';
  const [open, setOpen] = useState(false);
  const id = useId();
  const soon = g.status === 'soon';
  const legal = legalLine(g.key, chrome);
  const [lead, ...rest] = prices;
  const hasPanel = rest.length > 0 || g.includes.length > 0 || g.excludes.length > 0 || g.milestones.length > 0 || Boolean(g.duration) || Boolean(legal) || guides.length > 0;

  return (
    <article id={g.key} className={`scroll-mt-28 border-t border-sr-line-light first:border-t-0 ${open ? 'bg-sr-blush-tint' : 'bg-white'}`}>
      <div className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 px-4 py-4 md:grid-cols-[76px_minmax(0,1.7fr)_minmax(0,1fr)_auto_auto] md:gap-x-5 md:px-6">
        <div className="relative h-14 w-16 overflow-hidden rounded-sr-row md:h-[60px] md:w-[76px]" style={{ backgroundColor: theme.primary }}>
          {!g.image && flag && (
            <svg viewBox={`0 0 ${FLAGS[flag].w} ${FLAGS[flag].h}`} preserveAspectRatio="xMinYMin slice" className="absolute inset-0 h-full w-full" role="img" aria-label={g.imageAlt || `Flag of ${FLAGS[flag].name}`}>
              <FlagShapes code={flag} uid={`row-${g.key}`} />
            </svg>
          )}
          {g.image && <Image src={g.image} alt={g.imageAlt} fill sizes="80px" className={`object-cover ${soon ? 'grayscale-[35%]' : ''}`} />}
        </div>

        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 text-[17px] font-black leading-[1.35] text-sr-mulberry">
            <Txt s={g.title} />
            {soon && <span className="rounded-full bg-sr-mulberry px-2.5 py-0.5 text-[11px] font-bold text-white">{chrome.soon}</span>}
            {g.awaitingLegalReview && <span className="rounded-sr-row bg-sr-saffron-soft px-2 py-0.5 text-[11px] font-bold text-sr-mulberry-deep">{chrome.awaitingReview}</span>}
          </h3>
          {g.summary && (
            <p className="mt-1 text-[13.5px] leading-[1.7] text-sr-ink-muted">
              <Txt s={g.summary} />
            </p>
          )}
          {g.note && (
            <p className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-bold leading-[1.6] text-sr-mulberry">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>
                <Txt s={g.note} />
              </span>
            </p>
          )}
        </div>

        {/* Price: the first tier; the others are in the panel. */}
        <div className="col-start-2 md:col-start-auto">
          {soon ? (
            <p className="text-sm font-bold text-sr-ink-muted">{chrome.soonNote}</p>
          ) : lead ? (
            <>
              <p className="text-[12px] text-sr-ink-muted">
                <Txt s={lead.label} />
              </p>
              <p className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="font-sr text-[26px] font-black leading-[1.15] tabular-nums text-sr-mulberry">{lead.amount ?? <Txt s={TBD} />}</span>
                <span className="text-[12px] font-bold text-sr-ink-muted">{currency.name}</span>
                {currency.code !== currency.name && (
                  <bdi dir="ltr" className="text-[12px] text-sr-ink-muted">
                    {currency.code}
                  </bdi>
                )}
              </p>
            </>
          ) : (
            <p className="text-sm font-black text-sr-mulberry">{chrome.priceLater}</p>
          )}
        </div>

        <div className="col-span-2 md:col-span-1">
          <PricingCta href={g.ctaHref} label={g.ctaLabel} routeKey={g.key} locale={locale} variant={soon ? 'sr-outline' : 'sr-navy'} className="w-full whitespace-nowrap md:w-auto" />
        </div>

        {hasPanel ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            onClick={() => setOpen((v) => !v)}
            className={`col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-sr-line-light bg-sr-blush px-4 text-[13px] font-extrabold text-sr-mulberry transition-colors duration-200 hover:bg-white md:col-span-1 md:w-11 md:px-0 ${focus}`}
          >
            <Plus className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-45' : ''}`} aria-hidden />
            <span className="md:sr-only">{open ? chrome.hideDetails : chrome.details}</span>
          </button>
        ) : (
          <span className="hidden md:block md:w-11" aria-hidden />
        )}
      </div>

      {hasPanel && (
        <div id={`${id}-panel`} hidden={!open} className="px-4 pb-6 motion-safe:animate-sr-panel md:ps-[120px] md:pe-6">
          {rest.length > 0 && (
            <ul className="mb-5 grid max-w-xl gap-1 border-y border-sr-line-light py-2 text-sm">
              {[lead, ...rest].map((p, i) => (
                <li key={i} className="flex items-baseline justify-between gap-4 py-1">
                  <span className="text-sr-mulberry-ink">
                    <Txt s={p.label} />
                  </span>
                  <span className="shrink-0 whitespace-nowrap">
                    <span className="font-sr text-lg font-black tabular-nums text-sr-mulberry">{p.amount ?? <Txt s={TBD} />}</span> <span className="font-bold">{currency.name}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="grid gap-6 text-[13.5px] leading-[1.75] md:grid-cols-[1.3fr_1fr_1fr]">
            {g.includes.length > 0 && (
              <div>
                <h4 className={H4}>{chrome.included}</h4>
                <ul className="space-y-1.5 text-sr-mulberry-ink">
                  {g.includes.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-1 h-4 w-4 shrink-0" style={{ color: theme.accentText }} aria-hidden />
                      <span>
                        <Txt s={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {g.excludes.length > 0 && (
              <div>
                <h4 className={H4}>{chrome.excluded}</h4>
                <ul className="space-y-1.5 text-sr-ink-muted">
                  {g.excludes.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Minus className="mt-1 h-4 w-4 shrink-0" aria-hidden />
                      <span>
                        <Txt s={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(g.milestones.length > 0 || g.duration) && (
              <div>
                <h4 className={H4}>{chrome.milestones}</h4>
                {g.duration && (
                  <p className="mb-2 flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="text-sr-ink-muted">{chrome.duration}:</span>
                    <span className="font-bold text-sr-mulberry">
                      <Txt s={g.duration} />
                    </span>
                  </p>
                )}
                {g.milestones.length > 0 && (
                  <ol className="list-decimal space-y-1 text-sr-mulberry-ink ps-5">
                    {g.milestones.map((m, i) => (
                      <li key={i}>
                        <Txt s={m} />
                      </li>
                    ))}
                  </ol>
                )}
                {CANADA_KEYS.includes(g.key) && g.milestones.length > 0 && <p className="mt-2 text-xs text-sr-ink-muted">{chrome.canadaMilestones}</p>}
              </div>
            )}
          </div>
          {legal && (
            <p className="mt-5 rounded-sr-row border-s-4 bg-white p-3 text-sm font-bold leading-relaxed text-sr-mulberry" style={{ borderColor: theme.accent }}>
              {legal}
            </p>
          )}
          {guides.length > 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm">
              <span className="text-sr-ink-muted">{chrome.guide}:</span>
              {guides.map((gd) => (
                <Link key={gd.href} href={gd.href} className={`inline-flex min-h-11 items-center gap-1 rounded-sm font-bold text-sr-gold-ink underline underline-offset-4 hover:no-underline ${focus}`}>
                  {gd.label}
                  <ArrowUpRight className={`h-3.5 w-3.5 ${isRtl ? '-scale-x-100' : ''}`} aria-hidden />
                </Link>
              ))}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default function SrPriceLedger({ rows, locale, chrome }: { rows: LedgerRow[]; locale: string; chrome: CardChrome }) {
  return (
    <div className="overflow-hidden rounded-sr-card border border-sr-line-light bg-white shadow-sr-card">
      {rows.map((r) => (
        <Row key={r.g.key} row={r} locale={locale} chrome={chrome} />
      ))}
    </div>
  );
}
