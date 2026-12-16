'use client';
// ============================================================================
// Component: components/silk-road/SrStepRail.tsx
// The booking step rail (spec 19-1 §3.2 row 2a, §5.6, §7; shared candidate
// for 07's progress), in two forms, one shown at a time:
//  - wide (xl): Stitch's vertical rail — «مراحل رزرو», then numbered stations
//    on a 2px line at the start side, each with «گام ۱» over its label; the
//    line fills saffron down to the current one. Sticky only on tall screens.
//  - narrow: a compact horizontal strip, numbers on a dashed road; phones
//    show only the current step's short label, wider screens all of them.
// Both: aria-current="step" on the current station; stations past maxVisited
// are aria-disabled (still focusable, with a hint), never `disabled`; done
// stations keep a tick and a hidden «انجام شد» (not colour only).
// ============================================================================
import React from 'react';

const FILL_X = ['scale-x-0', 'scale-x-[0.3333]', 'scale-x-[0.6667]', 'scale-x-100'] as const;
const FILL_Y = ['scale-y-0', 'scale-y-[0.3333]', 'scale-y-[0.6667]', 'scale-y-100'] as const;
const FA = ['۱', '۲', '۳', '۴', '۵', '۶'];

type Station = { label: string; short: string; isCurrent: boolean; isDone: boolean; reachable: boolean; locked: boolean };

export default function SrStepRail({
  label,
  steps,
  short,
  current,
  maxVisited,
  done = false,
  onJump,
  lockedHint,
  doneLabel,
  stepN,
  digits = FA,
  ltr = false,
}: {
  label: string;
  steps: readonly string[];
  /** Shorter labels for phones. */
  short: readonly string[];
  current: number;
  maxVisited: number;
  /** Every station done (the confirmation). */
  done?: boolean;
  onJump: (i: number) => void;
  lockedHint: string;
  doneLabel: string;
  /** «گام ۱»: the kicker over each label on the vertical rail. */
  stepN: (i: number) => string;
  /** Station numbers (Persian digits by default). */
  digits?: readonly string[];
  /** Left-to-right page: the compact strip fills from the left. */
  ltr?: boolean;
}) {
  const lockId = React.useId();
  const n = steps.length;
  const third = done ? 3 : Math.round((Math.min(current, n - 1) / Math.max(1, n - 1)) * 3);

  const stations: Station[] = steps.map((s, i) => {
    const isCurrent = !done && i === current;
    const isDone = done || (i < maxVisited && !isCurrent) || i < current;
    return { label: s, short: short[i], isCurrent, isDone, reachable: !isDone && !isCurrent && i <= maxVisited, locked: !done && i > maxVisited };
  });

  const press = (i: number, st: Station) => {
    if (!st.locked && !done && i !== current) onJump(i);
  };
  const btnProps = (i: number, st: Station) => ({
    type: 'button' as const,
    'aria-current': st.isCurrent ? ('step' as const) : undefined,
    'aria-disabled': st.locked || done ? true : undefined,
    'aria-describedby': st.locked ? lockId : undefined,
    onClick: () => press(i, st),
  });
  const cursor = (st: Station) => (st.locked ? 'cursor-not-allowed' : done || st.isCurrent ? 'cursor-default' : 'cursor-pointer');
  const ring = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

  const dot = (i: number, st: Station) => (
    <span
      aria-hidden="true"
      className={`relative z-[1] grid size-[34px] shrink-0 place-items-center rounded-full border-2 font-sr-num text-[14px] font-bold transition-colors duration-250 motion-reduce:transition-none ${
        st.isCurrent
          ? 'border-sr-saffron bg-sr-mulberry text-sr-saffron ring-[3px] ring-sr-saffron/25'
          : st.isDone
            ? 'border-sr-saffron bg-sr-saffron text-sr-mulberry-deep group-hover:bg-sr-saffron-soft'
            : st.reachable
              ? 'border-sr-mulberry bg-white text-sr-mulberry'
              : 'border-sr-line-light bg-sr-blush-tint text-sr-ink-muted'
      }`}
    >
      {st.isDone && !st.isCurrent ? (
        <svg viewBox="0 0 16 16" className="size-4" fill="none">
          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-current [stroke-dasharray:1] motion-safe:animate-sr-tick" />
        </svg>
      ) : (
        digits[i]
      )}
    </span>
  );
  const doneNote = (st: Station) => (st.isDone && !st.isCurrent ? <span className="sr-only"> ({doneLabel})</span> : null);

  return (
    <>
      <p id={lockId} hidden>
        {lockedHint}
      </p>

      {/* Wide: Stitch's vertical rail. */}
      <nav aria-label={label} className="hidden rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-5 xl:sticky xl:top-24 xl:block [@media(max-height:760px)]:static">
        <p aria-hidden="true" className="mb-4 text-[13px] font-black text-sr-mulberry">
          {label}
        </p>
        <div className="relative">
          <span aria-hidden="true" className="pointer-events-none absolute bottom-[17px] start-[16px] top-[17px] w-0.5 border-s-2 border-dashed border-sr-line-light" />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-[17px] start-[16px] top-[17px] w-0.5 origin-top rounded-full bg-sr-saffron transition-transform duration-250 ease-out motion-reduce:transition-none ${FILL_Y[third]}`}
          />
          <ol className="relative m-0 flex list-none flex-col gap-5 p-0">
            {stations.map((st, i) => (
              <li key={st.label}>
                <button {...btnProps(i, st)} className={`group flex min-h-11 w-full items-center gap-3 rounded-sr-card text-start ${cursor(st)} ${ring}`}>
                  {dot(i, st)}
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[11.5px] font-extrabold text-sr-gold-ink">{stepN(i + 1)}</span>
                    <span className={`text-[14px] leading-[1.6] ${st.isCurrent ? 'font-black text-sr-mulberry' : st.isDone ? 'font-extrabold text-sr-mulberry-ink' : 'font-bold text-sr-ink-muted'}`}>
                      {st.label}
                      {doneNote(st)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      {/* Narrow: a compact horizontal strip. */}
      <nav aria-label={label} className="xl:hidden">
        <div className="relative">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12.5%] top-[21px] h-0.5 border-t-2 border-dashed border-sr-line-light" />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-[12.5%] top-[21px] h-0.5 ${ltr ? 'origin-left' : 'origin-right'} rounded-full bg-sr-saffron transition-transform duration-250 ease-out motion-reduce:transition-none ${FILL_X[third]}`}
          />
          <ol className="relative m-0 grid list-none grid-cols-4 p-0">
            {stations.map((st, i) => (
              <li key={st.label} className="flex justify-center">
                <button {...btnProps(i, st)} className={`group flex min-h-11 min-w-11 flex-col items-center gap-1 rounded-sr-card px-1 pb-1 pt-0.5 text-center ${cursor(st)} ${ring}`}>
                  {dot(i, st)}
                  <span className={`text-[12.5px] leading-[1.5] sm:text-[13px] ${st.isCurrent ? 'font-black text-sr-mulberry' : st.isDone ? 'font-extrabold text-sr-mulberry-ink' : 'font-bold text-sr-ink-muted'}`}>
                    {/* Phones: only the current step is named; the rest keep their name for screen readers. */}
                    <span className={st.isCurrent ? 'sm:hidden' : 'sr-only sm:hidden'}>{st.short}</span>
                    <span className="hidden sm:inline">{st.short}</span>
                    {doneNote(st)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </>
  );
}
