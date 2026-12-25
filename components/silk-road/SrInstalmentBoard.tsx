'use client';
// ============================================================================
// Component: components/silk-road/SrInstalmentBoard.tsx
// /fa/pricing, the instalment board (spec 06 §5.1, §10, §12.2–3). Columns:
// an axis of four phases (aria-hidden; each phase repeats its name inside
// the route items as sr-only text), then one <section> per route with its
// h3, an ordered list of the four phases and the refund slip. No amounts:
// every word comes from the route guides (lib/silk-road/instalments).
//
// - View: radiogroup «نمایش مسیر» (both / one route); roving tabindex,
//   nextIndex(…, 'rtl'), selection follows focus. A sr-only status says
//   «نمایش: …» on change only (never on first load). The hidden route gets
//   the `hidden` attribute. Below md «هر دو» is not offered and the first
//   route is shown (set after mount, silently).
// - One route: the grid narrows to axis + one column and a strip shows its
//   phase-1 deliverables and the contract term.
// - Phase 2 (the evaluating body's approval) is tinted and tagged with the
//   route's own approval label; instalments hang off their phase like
//   luggage tags; phase 3 shows an empty dashed tag.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import type { InstalmentRoute } from '@/lib/silk-road/instalments';
import { nextIndex } from '@/lib/silk-road/keys';
import { toPersianDigits as faDigits } from '@/lib/fa/format';
import { pricingLabels } from '@/content/fa/silk-road-labels';
import { pricingLabelsEn } from '@/content/en/pricing-board';
import SrLatin from './guide/SrLatin';
import SrRefundSlip from './SrRefundSlip';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';

export type BoardColumn = {
  route: InstalmentRoute;
  /** «دانمارک» (admin groupMeta guide label). */
  name: string;
  image: { src: string; alt: string };
};

/** Instalment number per phase (1-based), or null on the phase without a payment. */
function instalmentNumbers(route: InstalmentRoute): (number | null)[] {
  let n = 0;
  return route.phases.map((p) => (p.instalment ? ++n : null));
}

export default function SrInstalmentBoard({
  columns,
  caption,
  sub,
  locale = 'fa',
}: {
  columns: BoardColumn[];
  caption: string;
  sub: string;
  /** English (/en/pricing): content/en/pricing-board labels, Latin digits, left-to-right keys. */
  locale?: 'fa' | 'en';
}) {
  const en = locale === 'en';
  const L = en ? pricingLabelsEn : pricingLabels;
  const fa = (s: string) => (en ? s : faDigits(s));
  const multi = columns.length > 1;
  // 0 = both (when offered), k = column k-1.
  const options = multi ? [L.both, ...columns.map((c) => c.name)] : [];
  const [sel, setSel] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [announce, setAnnounce] = useState('');
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!multi) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const apply = () => {
      setNarrow(mq.matches);
      if (mq.matches) setSel((s) => (s === 0 ? 1 : s));
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [multi]);

  const offered = options.map((_, i) => !(narrow && i === 0));
  const offeredIdx = options.map((_, i) => i).filter((i) => offered[i]);

  const choose = (i: number, focus: boolean) => {
    setSel(i);
    setAnnounce(L.viewing(options[i]));
    if (focus) radios.current[i]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const pos = offeredIdx.indexOf(i);
    const next = nextIndex(pos, e.key, offeredIdx.length, en ? 'ltr' : 'rtl');
    if (next === null) return;
    e.preventDefault();
    choose(offeredIdx[next], true);
  };

  const single = multi ? sel !== 0 : true;
  const shown = (k: number) => !multi || sel === 0 || sel === k + 1;
  const one = single ? columns[multi ? sel - 1 : 0] : null;
  const axisRoute = columns[0].route;
  const nums = instalmentNumbers(axisRoute);
  const cols = single ? 'lg:grid-cols-[270px_minmax(0,1fr)]' : 'lg:grid-cols-[270px_minmax(0,1fr)_minmax(0,1fr)]';

  return (
    <div className="mt-8">
      {multi && (
        <div
          role="radiogroup"
          aria-label={L.viewGroup}
          className="relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-sr-control-edge bg-sr-blush p-1"
        >
          {options.map((o, i) => {
            const on = sel === i;
            return (
              <button
                key={o}
                ref={(el) => {
                  radios.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                hidden={!offered[i]}
                onClick={() => choose(i, false)}
                onKeyDown={(e) => onKey(e, i)}
                className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[13.5px] font-extrabold transition-colors duration-200 ${focusNavy} ${
                  on ? 'bg-sr-mulberry text-sr-saffron' : 'text-sr-mulberry hover:bg-white'
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}
      <p role="status" className="sr-only">
        {announce}
      </p>

      <div className={`mt-5 grid grid-cols-1 overflow-hidden rounded-sr-board border border-sr-line-light bg-white shadow-sr-paper lg:grid-rows-[auto_repeat(4,auto)_auto] ${cols}`}>
        {/* Axis (decorative: each route item names its phase for screen readers). */}
        <div aria-hidden="true" className="relative hidden border-e border-sr-line-light bg-sr-blush-tint lg:row-span-6 lg:grid lg:grid-rows-subgrid">
          <span className="absolute bottom-[120px] start-10 top-[150px] w-0 origin-top border-s-2 border-dashed border-sr-saffron motion-safe:animate-sr-route-y" />
          <div className="flex min-h-[148px] flex-col justify-end border-b border-sr-line-light px-[22px] py-5">
            <p className="text-[15px] font-black text-sr-mulberry">{caption}</p>
            <p className="mt-1 text-xs leading-[1.7] text-sr-ink-muted">{sub}</p>
          </div>
          {axisRoute.phases.map((p, i) => (
            <div key={p.name} className={`relative flex items-start gap-3 border-b border-sr-line-light px-[22px] py-5 ${i === 1 ? 'bg-sr-blush' : ''}`}>
              {nums[i] !== null ? (
                <span className="relative z-10 grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full bg-sr-mulberry text-[15px] font-black text-sr-saffron ring-2 ring-sr-saffron motion-safe:animate-pop">
                  {fa(String(nums[i]))}
                </span>
              ) : (
                <span className="relative z-10 h-[38px] w-[38px] shrink-0 rounded-full border-2 border-dashed border-sr-saffron bg-sr-blush-tint" />
              )}
              <span className="pt-1.5">
                <span className="block text-[15px] font-black text-sr-mulberry">{p.name}</span>
                <span className="block text-xs text-sr-ink-muted">{nums[i] !== null ? L.instalment(fa(String(nums[i]))) : L.noPayment}</span>
              </span>
            </div>
          ))}
          <div />
        </div>

        {columns.map((c, k) => {
          const r = c.route;
          const n = instalmentNumbers(r);
          const hId = `board-${r.key}`;
          return (
            <section
              key={r.key}
              aria-labelledby={hId}
              hidden={!shown(k)}
              className={`min-w-0 border-sr-line-light lg:row-span-6 lg:grid lg:grid-rows-subgrid [&[hidden]]:!hidden ${k > 0 ? 'border-t lg:border-s lg:border-t-0' : ''}`}
            >
              <div className="relative border-b border-sr-line-light">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-[3px] bg-sr-saffron" />
                <div className="group/head relative h-[88px] overflow-hidden">
                  <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover transition-transform duration-[250ms] group-hover/head:scale-[1.04] motion-reduce:transition-none" />
                </div>
                <div className="px-5 py-[18px]">
                  <h3 id={hId} className="text-xl font-black text-sr-mulberry">
                    {c.name}
                  </h3>
                  <Link
                    href={r.guidePath}
                    className={`mt-1 inline-flex min-h-11 items-center rounded-sm text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:decoration-2 ${focusNavy}`}
                  >
                    {L.guideOf(c.name)}
                  </Link>
                </div>
              </div>
              <ol className="m-0 list-none p-0 lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                {r.phases.map((p, i) => (
                  <li key={p.name} className={`border-b border-sr-line-light px-5 py-5 ${i === 1 ? 'bg-sr-blush ring-1 ring-inset ring-sr-saffron/50' : ''}`}>
                    {/* The axis is aria-hidden on wide screens and absent on narrow ones: the phase is named here. */}
                    <p className="mb-1.5 flex items-center gap-2 text-[13px] font-black text-sr-mulberry lg:sr-only">
                      {p.name}
                    </p>
                    {i === 1 && (
                      <span className="mb-2 inline-flex rounded-full border border-sr-gold-ink/40 bg-white px-2.5 py-0.5 text-[11.5px] font-extrabold text-sr-gold-ink">
                        <SrLatin text={r.approvalLabel} locale={locale} />
                      </span>
                    )}
                    <p className="text-sm leading-[1.75] text-sr-mulberry-ink">
                      <SrLatin text={p.text} locale={locale} />
                    </p>
                    {/* The luggage tag: a short saffron thread and a chip; the unpaid phase gets an empty dashed tag. */}
                    <div className="mt-2.5 flex items-center gap-0">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sr-saffron" />
                      <span aria-hidden="true" className="h-px w-4 bg-sr-saffron" />
                      {p.instalment ? (
                        <span className="rounded-full border border-sr-saffron bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-mulberry">
                          {n[i] !== null && <span className="sr-only">{L.instalment(fa(String(n[i])))}: </span>}
                          <SrLatin text={p.instalment} locale={locale} />
                        </span>
                      ) : (
                        <span className="rounded-full border border-dashed border-sr-control-edge px-3 py-1 text-[12.5px] text-sr-ink-muted">{L.noPayment}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="bg-sr-blush-tint px-5 py-5">
                <SrRefundSlip refund={r.refund} route={c.name} guideHref={r.guidePath} {...(en ? { locale } : {})} />
              </div>
            </section>
          );
        })}
      </div>

      {one && (
        <div key={one.route.key} className="mt-4 rounded-sr-panel bg-sr-blush px-5 py-4 motion-safe:animate-sr-panel">
          <p className="text-[13px] font-black text-sr-mulberry">{L.deliverables(one.name)}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {one.route.deliverables.map((d) => (
              <li key={d} className="rounded-full border border-sr-line-light bg-white px-3 py-1 text-[12.5px] font-bold text-sr-mulberry">
                <SrLatin text={d} locale={locale} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] leading-[1.8] text-sr-ink-muted">{one.route.term}</p>
        </div>
      )}
    </div>
  );
}
