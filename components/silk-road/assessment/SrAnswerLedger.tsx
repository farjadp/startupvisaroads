'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrAnswerLedger.tsx
// «پاسخ‌های شما» (spec 07 §5, §12.2): one chip per answered question, in
// question order; a chip jumps back to its question. On the navy pane (lg)
// the box hangs from the gold binder clip and each chip has a punched hole
// at its start edge; below lg the same list is a light, scrolling row under
// the form. Chip text is the live option label; its accessible name adds
// the full question (the short labels are held: not written yet).
// ============================================================================
import React from 'react';
import SrClip from '../SrClip';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import { toPersianDigits as fa } from '@/lib/fa/format';
import type { LedgerItem } from '@/lib/silk-road/quiz-flow';

export default function SrAnswerLedger({
  items,
  current,
  total,
  onJump,
  tone,
}: {
  items: LedgerItem[];
  current: number;
  total: number;
  onJump: (idx: number) => void;
  tone: 'navy' | 'light';
}) {
  const navy = tone === 'navy';
  return (
    <div
      className={
        navy
          ? 'relative rounded-sr-panel border border-white/[0.18] bg-sr-mulberry-deep/[0.84] px-[18px] pb-4 pt-5'
          : 'rounded-sr-card bg-sr-blush-tint px-4 py-3'
      }
    >
      {navy && <SrClip className="absolute -top-7 end-6 h-12 w-11 -rotate-[4deg]" />}
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <p className={`text-[12.5px] font-extrabold ${navy ? 'text-sr-saffron-soft' : 'text-sr-mulberry'}`}>
          {L.ledgerHead}
          <span className="sr-only"> ({L.ledgerHint})</span>
        </p>
        <p className={`text-[12px] font-bold ${navy ? 'text-white/80' : 'text-sr-ink-muted'}`}>
          {fa(items.length)} / {fa(total)}
        </p>
      </div>
      {items.length === 0 ? (
        <p className={`text-[12.5px] leading-[1.8] ${navy ? 'text-white/80' : 'text-sr-ink-muted'}`}>{L.ledgerEmpty}</p>
      ) : (
        <ul className={`m-0 flex list-none gap-2 p-0 ${navy ? 'flex-wrap' : 'snap-x overflow-x-auto pb-1 [mask-image:linear-gradient(to_left,transparent,black_24px)] md:flex-wrap md:[mask-image:none]'}`}>
          {items.map((it) => {
            const isCurrent = it.idx === current;
            return (
              <li key={it.idx} className="shrink-0 snap-start motion-safe:animate-sr-card-in">
                <button
                  type="button"
                  onClick={() => onJump(it.idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={L.ledgerChip(it.title, it.label)}
                  className={`inline-flex min-h-11 max-w-[30ch] items-center gap-2 rounded-full border ps-2 pe-3.5 text-[12px] font-bold transition-colors duration-150 motion-reduce:transition-none ${
                    navy
                      ? `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron ${isCurrent ? 'border-sr-saffron bg-sr-saffron/[0.22] text-sr-saffron-soft' : 'border-white/[0.24] bg-white/[0.08] text-white hover:border-sr-saffron hover:text-sr-saffron-soft'}`
                      : `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry ${isCurrent ? 'border-sr-mulberry bg-white text-sr-mulberry' : 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-saffron'}`
                  }`}
                >
                  <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${navy ? 'bg-sr-mulberry-deep ring-1 ring-white/40' : 'bg-sr-blush-tint ring-1 ring-sr-line-light'}`} />
                  <span aria-hidden="true" className="me-0.5 text-[11px] opacity-80">{fa(it.idx + 1)}</span>
                  <span aria-hidden="true" className="truncate">{it.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
