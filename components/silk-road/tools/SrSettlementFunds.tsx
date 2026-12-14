'use client';
// ============================================================================
// Component: components/silk-road/tools/SrSettlementFunds.tsx
// «برای خانواده‌تان چقدر پول باید نشان بدهید؟» (spec design/silk-road/specs/
// tools.md §5). Pick a route and a household; the official figure comes
// from lib/fa/settlement-funds over the route's own lines, in its own
// currency, with an indicative USD and EUR line (lib/fx, ECB date shown) and
// the line's source. No toman: there is no dated official rate to cite.
// ============================================================================
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { OPTIONS, optionOf } from '@/lib/fa/route-finder';
import { convert, type FxCurrency } from '@/lib/fx';
import { fundsFor, householdSize, type FundsGroup, type FundsRoute } from '@/lib/fa/settlement-funds';
import { finderQuestion } from '@/content/fa/which-path';
import { fundsCopy as C, toolsCommon as T } from '@/content/fa/tools';
import { trackToolResult } from '@/lib/analytics';
import { toPersianDigits } from '@/lib/fa/format';
import { domainOf } from '@/lib/silk-road/guide';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';
import { SrMoney, SrSegment, SrSelect, faAmount, ringMul } from './SrToolParts';

function About({ amount, currency }: { amount: number; currency: string }) {
  const cur = currency as FxCurrency;
  const usd = cur === 'USD' ? null : faAmount(convert(amount, cur, 'USD'));
  const eur = cur === 'EUR' ? null : faAmount(convert(amount, cur, 'EUR'));
  if (!usd && !eur) return null;
  return (
    <p className="mt-1 text-[13px] font-bold text-sr-ink-muted">
      {usd && (
        <span>
          حدود {usd}{' '}
          <bdi dir="ltr" className="font-sans">
            USD
          </bdi>
        </span>
      )}
      {usd && eur && ' · '}
      {eur && (
        <span>
          حدود {eur}{' '}
          <bdi dir="ltr" className="font-sans">
            EUR
          </bdi>
        </span>
      )}
    </p>
  );
}

function SourceLink({ url }: { url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-1 rounded-sm text-[12.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
      {T.source}: <bdi dir="ltr">{domainOf(url)}</bdi>
    </a>
  );
}

function Group({ g }: { g: FundsGroup }) {
  if (g.kind === 'alternatives') {
    return (
      <div className="rounded-sr-card border border-sr-line-light bg-white px-4 py-4 sm:px-5">
        <p className="text-[13.5px] leading-[1.85] text-sr-mulberry-ink">{C.alternatives}</p>
        <ul className="m-0 mt-3 grid list-none gap-3 p-0">
          {g.lines.map((l) => (
            <li key={l.key} className="border-t border-sr-line-light pt-3 first:border-0 first:pt-0">
              <p className="text-[14px] font-bold leading-[1.8]">
                <SrLatin text={l.label} />
              </p>
              <p className="mt-1 text-[22px] font-black text-sr-mulberry">
                <SrMoney amount={l.amount} currency={l.currency} /> <span className="text-[13px] font-bold text-sr-ink-muted">{C.basis[l.basis]}</span>
              </p>
              <About amount={l.amount} currency={l.currency} />
              <SourceLink url={l.source} />
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const sources = Array.from(new Set(g.parts.map((p) => p.line.source)));
  return (
    <div className="rounded-sr-card border border-sr-line-light bg-white px-4 py-4 sm:px-5">
      <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{g.family === 'scaled' ? C.total : C.forYou}</p>
      <p className="mt-1 text-[clamp(26px,3vw,34px)] font-black leading-[1.3] text-sr-mulberry">
        <SrMoney amount={g.amount} currency={g.currency} /> <span className="text-[14px] font-bold text-sr-ink-muted">{C.basis[g.basis]}</span>
      </p>
      <About amount={g.amount} currency={g.currency} />
      {g.family === 'single-only' && <p className="mt-2 rounded-sr-card bg-sr-blush-tint px-3 py-2 text-[13px] font-bold leading-[1.8] text-sr-mulberry">{C.singleOnly}</p>}
      {g.parts.some((p) => p.line.openEnded) && <p className="mt-2 text-[13px] leading-[1.8] text-sr-ink-muted">{C.openEnded}</p>}
      <p className="mt-3 text-[12.5px] font-extrabold text-sr-ink-muted">{C.parts}</p>
      <ul className="m-0 mt-1 grid list-none gap-1 p-0 text-[13.5px] leading-[1.8]">
        {g.parts.map((p) => (
          <li key={p.line.key} className="flex flex-wrap items-baseline gap-x-2">
            <span className="min-w-0">
              <SrLatin text={p.line.label} />
            </span>
            <span className="font-bold text-sr-mulberry">
              <SrMoney amount={p.line.amount} currency={p.line.currency} />
              {p.count > 1 && <span className="ms-1">{C.times(p.count)}</span>}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-1 flex flex-wrap gap-x-4">
        {sources.map((s) => (
          <SourceLink key={s} url={s} />
        ))}
      </div>
    </div>
  );
}

export default function SrSettlementFunds({ routes, fxDate, initialRoute }: { routes: FundsRoute[]; fxDate: string; initialRoute?: string }) {
  const [key, setKey] = useState(initialRoute && routes.some((r) => r.key === initialRoute) ? initialRoute : routes[0]?.key ?? '');
  const [household, setHousehold] = useState('solo');
  const route = routes.find((r) => r.key === key);
  const w = useMemo(() => ({ spouse: false, children: 0, founders: 1, ...optionOf('household', household)?.who }), [household]);
  const groups = useMemo(() => (route ? fundsFor(route, w) : []), [route, w]);

  const tracked = useRef(false);
  const [said, setSaid] = useState('');
  // Silent on load; after a family-size or route change, one polite line with the new amount.
  const first = useRef(true);
  useEffect(() => {
    if (!route) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      setSaid(C.announce(route.name, householdSize(w), groups));
      if (!tracked.current && (household !== 'solo' || key !== routes[0]?.key)) {
        tracked.current = true;
        trackToolResult('funds');
      }
    }, 600);
    return () => clearTimeout(t);
  }, [route, household, key, routes, w, groups]);

  const hq = finderQuestion('household');
  const householdOpts = OPTIONS.household.map((o) => ({ id: o.id, label: (hq.options as Record<string, { label: string }>)[o.id]?.label ?? o.id }));

  if (!routes.length) return <p className="rounded-sr-card bg-white px-4 py-3 text-[14px]">{C.none}</p>;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <section aria-labelledby="funds-form" className="rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 sm:px-7 sm:py-6">
        <h2 id="funds-form" className="sr-only">
          {C.route}
        </h2>
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-6">
          <SrSelect id="funds-route" label={C.route} options={routes.map((r) => ({ id: r.key, label: r.name }))} value={key} onChange={setKey} />
          <SrSegment name="funds-household" legend={C.household} options={householdOpts.map((o) => ({ id: o.id, label: o.label }))} value={household} onChange={setHousehold} />
        </form>
        <p className="mt-5 text-[12.5px] leading-[1.8] text-sr-ink-muted">{C.others}</p>
      </section>

      <section aria-labelledby="funds-result" className="rounded-sr-panel bg-sr-mulberry-deep px-5 py-5 text-white sm:px-7 sm:py-6 lg:sticky lg:top-24">
        <h2 id="funds-result" className="text-[19px] font-black">
          {route ? <SrLatin text={C.resultHeading(route.name)} /> : C.none}
        </h2>
        <p className="mt-1 text-[13px] font-bold text-white/80">{C.household}: {householdOpts.find((o) => o.id === household)?.label} · {toPersianDigits(householdSize(w))} نفر</p>
        <p role="status" className="sr-only">
          {said}
        </p>
        <div className="mt-4 grid gap-3 text-sr-mulberry-ink">
          {groups.length ? groups.map((g, i) => <Group key={i} g={g} />) : <p className="rounded-sr-card bg-white px-4 py-3 text-[14px]">{C.none}</p>}
        </div>
        <p className="mt-3 text-[12px] leading-[1.8] text-white/80">{T.fx(fxDate)}</p>
        <p className="text-[12px] leading-[1.8] text-white/80">{C.noToman}</p>
        {route?.guide && (
          <SrTrackedLink href={route.guide} area="page" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-5 py-2.5 text-[14px] font-black text-sr-mulberry-deep hover:bg-sr-saffron-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
            {T.guide}
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </SrTrackedLink>
        )}
      </section>
    </div>
  );
}
