'use client';
// ============================================================================
// Component: components/silk-road/guide/SrFeeEstimator.tsx
// The cost page's government-fee estimator (spec 04 §5.4, §12.1–12.3), the
// widget of section 2 «هزینه‌های دولتی IRCC». Controls on the start side
// (principal fixed, partner switch, children stepper 0–10, a row of line
// figures for the household), the receipt beside it: one line per member,
// the total (biometrics outside it, as the design), then biometrics and the
// total with biometrics — the figure the live callout quotes (family of four:
// ۴٬۷۹۵). Torn foot, the «متوقف» stamp in its corner, the IRCC source and
// read date on the stub, and the two live lines that stay outside it.
//
// Arithmetic: lib/silk-road/specialist.ts › feeEstimate over IRCC_FEES
// (lib/canada-suv.ts). Server render = principal alone (۲٬۴۹۵ / ۲٬۵۸۰).
// Nothing here is tracked: household make-up is personal (spec 04 §8).
// ============================================================================
import React, { useId, useState } from 'react';
import { CHILDREN_MAX, faMoney, feeEstimate, type Fees } from '@/lib/silk-road/specialist';
import { specialistLabels as L, programmeLabels } from '@/content/fa/silk-road-labels';
import { useTween } from './useTween';
import SrStamp from '../SrStamp';

const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

function Cad() {
  return (
    <bdi dir="ltr" className="ms-1 text-[0.72em] font-bold text-sr-ink-muted">
      CAD
    </bdi>
  );
}

/** A household member, drawn in one stroke (decorative). */
function Person({ small = false }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 24 32" className={`${small ? 'h-6' : 'h-8'} w-auto shrink-0 motion-safe:animate-sr-fade`} fill="none" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="7" r="4.5" className="stroke-sr-mulberry" />
      <path d="M3.5 30v-6.5a8.5 8.5 0 0 1 17 0V30" className="stroke-sr-mulberry" />
    </svg>
  );
}

/**
 * `final`: when `amount` is a tween, the settled figure. The counting number is
 * hidden from assistive tech and the final one is read instead (QA 04).
 */
function Row({ label, amount, final, strong = false, enter = false }: { label: string; amount: number; final?: number; strong?: boolean; enter?: boolean }) {
  return (
    <div className={`flex items-baseline gap-2 py-2 ${enter ? 'motion-safe:animate-sr-panel' : ''}`}>
      <dt className={`shrink-0 text-sm ${strong ? 'font-black text-sr-mulberry' : 'text-sr-mulberry-ink'}`}>{label}</dt>
      <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-sr-mulberry/35" />
      <dd className={`shrink-0 tabular-nums ${strong ? 'text-lg font-black text-sr-mulberry' : 'text-sm font-bold text-sr-mulberry-ink'}`}>
        {final === undefined ? (
          faMoney(amount)
        ) : (
          <>
            <span aria-hidden="true">{faMoney(amount)}</span>
            <span className="sr-only">{faMoney(final)}</span>
          </>
        )}
        <Cad />
      </dd>
    </div>
  );
}

export default function SrFeeEstimator({
  fees,
  source,
  readOn,
  stamp,
  outside,
}: {
  fees: Fees;
  source: string;
  /** The read date, already formatted (faDate of IRCC_FEES_READ). */
  readOn: string;
  /** The status stamp's words, when the programme is paused (spec 04 §12.2). */
  stamp?: string;
  /** Live bullets of the section that the receipt does not add (medical exam, work permit). */
  outside: string[];
}) {
  const [partner, setPartner] = useState(false);
  const [children, setChildren] = useState(0);
  const e = feeEstimate({ partner, children }, fees);
  const total = useTween(e.total);
  const withBio = useTween(e.totalWithBiometrics);
  const id = useId().replace(/:/g, '');
  const partnerLabel = `${id}-partner`;
  const kidsLabel = `${id}-kids`;

  const lineLabel = (k: (typeof e.lines)[number]) =>
    k.key === 'principal' ? L.fees.principal : k.key === 'partner' ? L.fees.partner : L.fees.lineChildren(fa(k.count ?? 0));

  const stepBtn = `grid h-11 w-11 place-items-center rounded-full border border-sr-line-light bg-white text-xl font-black text-sr-mulberry transition-colors duration-150 hover:border-sr-saffron aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-sr-line-light ${focusNavy}`;

  return (
    <div className="relative grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
      {/* Controls */}
      <div role="group" aria-label={L.fees.controls} className="rounded-sr-panel border border-sr-line-light bg-white p-5 shadow-sr-paper md:p-6">
        {/* The household, one figure per member (decorative; the values are announced by the controls). */}
        <div aria-hidden="true" className="mb-5 flex min-h-10 flex-wrap items-end gap-1 border-b border-sr-line-light pb-4">
          <Person />
          {partner && <Person key="p" />}
          {Array.from({ length: children }, (_, k) => (
            <Person key={`c${k}`} small />
          ))}
        </div>

        <div className="divide-y divide-sr-line-light">
          <div className="flex min-h-14 items-center justify-between gap-4 py-2">
            <span className="text-sm font-bold text-sr-mulberry">{L.fees.principal}</span>
            <span className="rounded-full bg-sr-blush px-3 py-1 text-xs font-bold text-sr-mulberry">{L.fees.principalFixed}</span>
          </div>

          <div className="flex min-h-14 items-center justify-between gap-4 py-2">
            <span id={partnerLabel} className="text-sm font-bold text-sr-mulberry">
              {L.fees.partner}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={partner}
              aria-labelledby={partnerLabel}
              onClick={() => setPartner((p) => !p)}
              className={`inline-flex min-h-11 min-w-[88px] items-center justify-center gap-2 rounded-full border px-4 text-sm font-extrabold transition-colors duration-150 motion-reduce:transition-none ${focusNavy} ${
                partner ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-saffron'
              }`}
            >
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${partner ? 'bg-sr-saffron' : 'border border-sr-ink-muted'}`} />
              <span aria-hidden="true">{partner ? L.fees.yes : L.fees.no}</span>
            </button>
          </div>

          <div className="flex min-h-14 items-center justify-between gap-4 py-2">
            <span id={kidsLabel} className="text-sm font-bold text-sr-mulberry">
              {L.fees.children}
            </span>
            <div role="group" aria-labelledby={kidsLabel} className="flex items-center gap-2">
              {/* At a limit the button stays focusable (aria-disabled, click ignored), so focus is never lost. */}
              <button type="button" aria-label={L.fees.fewer} aria-disabled={children <= 0} onClick={() => children > 0 && setChildren((n) => Math.max(0, n - 1))} className={stepBtn}>
                <span aria-hidden="true">−</span>
              </button>
              <output aria-live="polite" className="min-w-8 text-center text-xl font-black tabular-nums text-sr-mulberry">
                {fa(children)}
              </output>
              <button type="button" aria-label={L.fees.more} aria-disabled={children >= CHILDREN_MAX} onClick={() => children < CHILDREN_MAX && setChildren((n) => Math.min(CHILDREN_MAX, n + 1))} className={stepBtn}>
                <span aria-hidden="true">+</span>
              </button>
            </div>
          </div>
        </div>

        {/* What stays outside the receipt: the live section's own lines, verbatim. */}
        {outside.length > 0 && (
          <div className="mt-5 rounded-sr-row border border-dashed border-sr-mulberry/35 bg-sr-blush-tint p-4">
            <p className="mb-2 text-xs font-extrabold text-sr-mulberry">{L.fees.outside}</p>
            <ul className="space-y-1.5 text-xs leading-[1.9] text-sr-ink-muted">
              {outside.map((o) => (
                <li key={o} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.75em] h-1 w-1 shrink-0 rounded-full bg-sr-mulberry/50" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Receipt */}
      <div className="lg:sticky lg:top-36">
        <div className="relative rounded-t-sr-card border-t-4 border-sr-saffron bg-white px-5 pb-6 pt-5 shadow-sr-paper md:px-6">
          <div className="mb-3 flex items-start justify-between gap-3">
            <p className="text-sm font-black text-sr-mulberry">{L.fees.receipt}</p>
            {stamp && (
              <SrStamp tone="paused" small className="shrink-0">
                {stamp}
              </SrStamp>
            )}
          </div>
          <dl>
            {e.lines.map((l) => (
              <Row key={l.key} label={lineLabel(l)} amount={l.amount} enter={l.key !== 'principal'} />
            ))}
          </dl>
          <dl className="mt-2 rounded-sr-row bg-sr-saffron/[0.16] px-3">
            <Row label={L.fees.total} amount={total} final={e.total} strong />
          </dl>
          <dl className="mt-1">
            <Row label={L.fees.biometrics} amount={e.biometrics} />
          </dl>
          <dl className="rounded-sr-row border border-sr-mulberry/20 px-3">
            <Row label={L.fees.totalWithBiometrics} amount={withBio} final={e.totalWithBiometrics} strong />
          </dl>
          {/* Announced once per change, final values only (never the counting tween). */}
          <p aria-live="polite" aria-atomic="true" className="sr-only">
            {L.fees.total}: {faMoney(e.total)} CAD · {L.fees.totalWithBiometrics}: {faMoney(e.totalWithBiometrics)} CAD
          </p>
          {/* The stub: source and read date, behind a perforation. */}
          <p className="mt-5 border-t border-dashed border-sr-mulberry/30 pt-3 text-xs leading-[1.9] text-sr-ink-muted">
            {L.fees.readOn} {readOn} ·{' '}
            <a href={source} target="_blank" rel="noopener noreferrer" className={`font-bold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry ${focusNavy}`}>
              {L.fees.sourceLink}
              <span className="sr-only"> {programmeLabels.newWindow}</span>
            </a>
          </p>
        </div>
        {/* Torn foot (decorative). */}
        <div aria-hidden="true" className="h-2.5 bg-[radial-gradient(circle_at_8px_0,white_6px,transparent_6.5px)] bg-[length:16px_10px] bg-repeat-x" />
      </div>

      {/* Phones: the totals ride along at the bottom until the receipt is in view. */}
      <div aria-hidden="true" className="sticky bottom-0 z-10 flex items-center justify-between gap-3 rounded-t-sr-row border border-sr-line-light bg-white/95 px-4 py-3 text-sm backdrop-blur lg:hidden">
        <span className="font-bold text-sr-mulberry">
          {L.fees.stickyTotal}: {faMoney(total)} <bdi dir="ltr">CAD</bdi>
        </span>
        <span className="text-xs text-sr-ink-muted">
          {L.fees.totalWithBiometrics}: {faMoney(withBio)}
        </span>
      </div>
    </div>
  );
}
