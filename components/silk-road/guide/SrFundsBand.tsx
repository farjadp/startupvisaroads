'use client';
// ============================================================================
// Component: components/silk-road/guide/SrFundsBand.tsx
// Settlement funds, compact (spec 04 §5.5), in «تمکن مالی» on the
// requirements page. A family-size select (1–9; 8 and 9 read «۷ + n نفر
// اضافه») gives IRCC's figure in saffron on the mulberry ground, and the
// IRCC table beside it marks the matching row with a sliding saffron rule.
// Figures: lib/canada-suv.ts › SUV_SETTLEMENT_FUNDS (+ the per-person extra),
// with their own update date and source. Without JS: the table, whole.
// ============================================================================
import React, { useId, useState } from 'react';
import { FUNDS_LISTED, FUNDS_MAX, faMoney, fundsFor } from '@/lib/silk-road/specialist';
import { specialistLabels as L, programmeLabels } from '@/content/fa/silk-road-labels';
import { useTween } from './useTween';

const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export default function SrFundsBand({
  table,
  extraEach,
  updated,
  source,
}: {
  table: Readonly<Record<number, number>>;
  extraEach: number;
  /** Already formatted (faDate). */
  updated: string;
  source: string;
}) {
  const [size, setSize] = useState(1);
  const r = fundsFor(size, table, extraEach);
  const shown = useTween(r.amount);
  const id = useId().replace(/:/g, '');
  const rows = Array.from({ length: FUNDS_LISTED }, (_, k) => k + 1);

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-sr-panel border border-sr-line-light bg-white shadow-sr-paper md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col justify-between gap-6 bg-sr-mulberry-deep p-5 text-white md:p-6">
        <div>
          <label htmlFor={`${id}-size`} className="block text-sm font-bold text-sr-saffron-soft">
            {L.funds.select}
          </label>
          <select
            id={`${id}-size`}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="mt-2 min-h-11 w-full max-w-[240px] cursor-pointer rounded-full border border-white/30 bg-sr-mulberry-deep px-4 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
          >
            {Array.from({ length: FUNDS_MAX }, (_, k) => k + 1).map((n) => (
              <option key={n} value={n}>
                {n <= FUNDS_LISTED ? L.funds.person(fa(n)) : L.funds.beyond(fa(n), fa(n - FUNDS_LISTED))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-xs font-bold text-white/[0.78]">{L.funds.result}</p>
          {/* The counting figure is hidden from assistive tech; the output holds only the final value (QA 04). */}
          <p aria-hidden="true" className="mt-1 text-[clamp(30px,4vw,42px)] font-black tabular-nums leading-none text-sr-saffron">
            {faMoney(shown)}
            <bdi dir="ltr" className="ms-2 text-base font-bold text-white/[0.78]">
              CAD
            </bdi>
          </p>
          <output htmlFor={`${id}-size`} aria-live="polite" aria-atomic="true" className="sr-only">
            {faMoney(r.amount)} CAD
          </output>
          <p className="mt-4 text-xs leading-[1.9] text-white/[0.78]">
            {L.funds.updated} {updated} ·{' '}
            <a href={source} target="_blank" rel="noopener noreferrer" className="font-bold text-sr-saffron-soft underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
              IRCC
              <span className="sr-only"> {programmeLabels.newWindow}</span>
            </a>
          </p>
        </div>
      </div>

      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{L.funds.tableCaption}</caption>
        <thead>
          <tr className="border-b border-sr-line-light text-xs text-sr-ink-muted">
            <th scope="col" className="px-5 py-2.5 text-start font-bold">
              {L.funds.colSize}
            </th>
            <th scope="col" className="px-5 py-2.5 text-end font-bold">
              {L.funds.colAmount}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((n) => {
            const on = r.row === n;
            return (
              <tr key={n} aria-current={on ? 'true' : undefined} className={`relative border-b border-sr-line-light/70 transition-colors duration-200 motion-reduce:transition-none ${on ? 'bg-sr-saffron/[0.18]' : ''}`}>
                <th scope="row" className={`relative px-5 py-2 text-start font-bold text-sr-mulberry ${on ? "before:absolute before:inset-y-1 before:start-0 before:w-[3px] before:rounded-full before:bg-sr-saffron before:content-['']" : ''}`}>
                  {L.funds.person(fa(n))}
                </th>
                <td className="px-5 py-2 text-end tabular-nums text-sr-mulberry-ink">{faMoney(table[n])}</td>
              </tr>
            );
          })}
          <tr aria-current={r.row === 'extra' ? 'true' : undefined} className={`transition-colors duration-200 motion-reduce:transition-none ${r.row === 'extra' ? 'bg-sr-saffron/[0.18]' : ''}`}>
            <th scope="row" className={`relative px-5 py-2 text-start font-bold text-sr-mulberry ${r.row === 'extra' ? "before:absolute before:inset-y-1 before:start-0 before:w-[3px] before:rounded-full before:bg-sr-saffron before:content-['']" : ''}`}>
              {L.funds.extraRow}
            </th>
            <td className="px-5 py-2 text-end tabular-nums text-sr-mulberry-ink">
              {faMoney(extraEach)}
              {r.extra > 0 && <span className="ms-1 text-xs font-black text-sr-mulberry">× {fa(r.extra)}</span>}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
