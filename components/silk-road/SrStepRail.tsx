'use client';
// ============================================================================
// Component: components/silk-road/SrStepRail.tsx
// A step rail drawn as a stretch of road (spec 19-1 §3.2, §5.6; shared
// candidate for 07's progress): numbered stations on a dashed line that
// fills saffron up to the current one. Right to left, like the page.
//  - aria-current="step" on the current station;
//  - stations past maxVisited are aria-disabled (still focusable, with a
//    hint), never `disabled`, so a keyboard user learns why;
//  - done stations keep a tick and a hidden «انجام شد» (not colour only).
// ============================================================================
import React from 'react';

const FILL = ['scale-x-0', 'scale-x-[0.3333]', 'scale-x-[0.6667]', 'scale-x-100'] as const;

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
}) {
  const lockId = React.useId();
  const n = steps.length;
  const fill = done ? FILL[3] : FILL[Math.round((Math.min(current, n - 1) / Math.max(1, n - 1)) * 3)];

  return (
    <nav aria-label={label}>
      <p id={lockId} hidden>
        {lockedHint}
      </p>
      <div className="relative">
        {/* The road: a dashed base and the saffron stretch already travelled. Stations sit on it. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12.5%] top-[21px] h-0.5 border-t-2 border-dashed border-sr-line-light" />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-[12.5%] top-[21px] h-0.5 origin-right rounded-full bg-sr-saffron transition-transform duration-250 ease-out motion-reduce:transition-none ${fill}`}
        />
        <ol className="relative m-0 grid list-none grid-cols-4 p-0">
          {steps.map((s, i) => {
            const isCurrent = !done && i === current;
            const isDone = done || (i < maxVisited && !isCurrent) || i < current;
            const reachable = !isDone && !isCurrent && i <= maxVisited;
            const locked = !done && i > maxVisited;
            return (
              <li key={s} className="flex justify-center">
                <button
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-disabled={locked || done ? true : undefined}
                  aria-describedby={locked ? lockId : undefined}
                  onClick={() => {
                    if (!locked && !done && i !== current) onJump(i);
                  }}
                  className={`group flex min-h-11 min-w-11 flex-col items-center gap-1.5 rounded-sr-card px-1 pb-1 pt-0.5 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry ${locked ? 'cursor-not-allowed' : done || isCurrent ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-[34px] place-items-center rounded-full border-2 font-sr-num text-[14px] font-bold transition-colors duration-250 motion-reduce:transition-none ${
                      isCurrent
                        ? 'border-sr-saffron bg-sr-mulberry text-sr-saffron ring-[3px] ring-sr-saffron/25'
                        : isDone
                          ? 'border-sr-saffron bg-sr-saffron text-sr-mulberry-deep group-hover:bg-sr-saffron-soft'
                          : reachable
                          ? 'border-sr-mulberry bg-white text-sr-mulberry'
                          : 'border-sr-line-light bg-sr-blush-tint text-sr-ink-muted'
                    }`}
                  >
                    {isDone && !isCurrent ? (
                      <svg viewBox="0 0 16 16" className="size-4" fill="none">
                        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-current [stroke-dasharray:1] motion-safe:animate-sr-tick" />
                      </svg>
                    ) : (
                      ['۱', '۲', '۳', '۴', '۵', '۶'][i]
                    )}
                  </span>
                  <span className={`text-[12.5px] leading-[1.5] sm:text-[13px] ${isCurrent ? 'font-black text-sr-mulberry' : isDone ? 'font-extrabold text-sr-mulberry-ink' : 'font-bold text-sr-ink-muted'}`}>
                    <span className="sm:hidden">{short[i]}</span>
                    <span className="hidden sm:inline">{s}</span>
                    {isDone && !isCurrent && <span className="sr-only"> ({doneLabel})</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
