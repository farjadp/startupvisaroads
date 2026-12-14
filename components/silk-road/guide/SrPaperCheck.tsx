'use client';

// ============================================================================
// Component: components/silk-road/guide/SrPaperCheck.tsx
// The requirements self-check on a sheet of ruled paper (spec 03 §5.6, §12.3;
// Stitch .fi-paper and its checklist script). The live FaCheck semantics win:
// each condition is answered «داریم» or «هنوز نه» (a checkbox cannot say
// "not yet") and the live verdict follows (lib/fa/check-verdict.ts).
//
// The paper: faint notebook rules every 28px under the head, a saffron margin
// rule, a count pill (aria-live). Answering «داریم» draws a saffron tick
// before the item's number (stroke-dashoffset, 150 ms) and underlines the
// item in saffron, as the design's checked label. «هنوز نه» frames the pill
// dashed. The verdict box carries the readiness bar (width, the one live
// exception to transform-only motion). Nothing is stored or sent.
//
// Completes the stop when every item is answered, as live.
// Copy: the bullets (live), verdict strings (live), title and note
// (content/fa/silk-road-labels.ts, awaiting approval).
// ============================================================================
import React, { useEffect, useState } from 'react';
import { useRoute } from '@/components/route/RouteProgress';
import { checkVerdict, type CheckAnswers } from '@/lib/fa/check-verdict';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { programmeLabels } from '@/content/fa/silk-road-labels';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

function Toggle({ pressed, dashed, describedBy, onClick, children }: { pressed: boolean; dashed?: boolean; describedBy: string; onClick: () => void; children: React.ReactNode }) {
  const on = pressed ? (dashed ? 'border-dashed border-sr-mulberry bg-white text-sr-mulberry' : 'border-sr-mulberry bg-sr-mulberry text-white') : 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-mulberry';
  return (
    <button type="button" aria-pressed={pressed} aria-describedby={describedBy} onClick={onClick} className={`min-h-11 rounded-full border px-4 text-sm font-bold transition-colors duration-150 motion-reduce:transition-none ${on} ${focus}`}>
      {children}
    </button>
  );
}

export default function SrPaperCheck({
  stopId,
  items,
  headingId,
  heading = true,
}: {
  stopId: string;
  items: string[];
  headingId: string;
  /** false for a second self-check on the page: its title is a <p>, so the outline keeps one h3 per paper. */
  heading?: boolean;
}) {
  const Title = heading ? 'h3' : 'p';
  const { complete } = useRoute();
  const [answers, setAnswers] = useState<CheckAnswers>({});
  const total = items.length;
  const v = checkVerdict(answers, total);

  useEffect(() => {
    if (v.answered === total) complete(stopId, 'شرایط را با خودتان سنجیدید');
  }, [v.answered, total, complete, stopId]);

  return (
    // .fi-paper
    <div className="relative flex flex-col gap-[18px] overflow-hidden rounded-sr-panel border border-sr-line-light bg-white px-5 py-6 shadow-sr-paper sm:px-[30px] sm:py-7">
      {/* Margin rule, 24px in from the start edge (§12.3). */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3 w-px bg-sr-saffron/35 sm:start-6" />

      {/* .fi-paper-head */}
      <div className="relative flex flex-wrap items-baseline justify-between gap-3 border-b border-sr-line-light pb-3.5">
        <Title id={headingId} className="text-xl font-black leading-[1.6] text-sr-mulberry sm:text-[22px]">
          {programmeLabels.paperTitle}
        </Title>
        <span aria-live="polite" className="whitespace-nowrap rounded-full bg-sr-blush px-3 py-1 text-[13px] font-extrabold text-sr-mulberry">
          {fa(v.answered)} از {fa(total)} پاسخ داده شد
        </span>
      </div>

      {/* Ruled sheet: 1px navy/5 every 28px. */}
      <ol
        aria-labelledby={headingId}
        className="relative grid bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_27px,theme(colors.sr.mulberry/5%)_27px,theme(colors.sr.mulberry/5%)_28px)]"
      >
        {items.map((t, i) => {
          const yes = answers[i] === true;
          const no = answers[i] === false;
          return (
            <li key={i} className="flex flex-col gap-2.5 border-b border-dashed border-sr-mulberry/25 bg-transparent px-1 py-3.5 last:border-b-0">
              <p className="flex gap-2 text-sm font-bold leading-[1.85] text-sr-mulberry">
                <span className="flex h-[1.85em] shrink-0 items-center gap-1 self-start">
                  {/* The drawn tick (stroke-dashoffset), only for «داریم». */}
                  <svg aria-hidden="true" viewBox="0 0 14 14" className={`h-3.5 w-3.5 ${yes ? '' : 'invisible'}`}>
                    <path
                      d="M2 7.5 L5.5 11 L12 3"
                      fill="none"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`stroke-sr-gold-dark ${yes ? 'animate-sr-tick motion-reduce:animate-none' : ''}`}
                    />
                  </svg>
                  <span className="font-black">{fa(i + 1)}.</span>
                </span>
                <span id={`${stopId}-c${i}`} className={`decoration-2 underline-offset-4 transition-[text-decoration-color] duration-150 motion-reduce:transition-none ${yes ? 'underline decoration-sr-saffron' : 'decoration-transparent'}`}>{t}</span>
              </p>
              <div className="flex flex-wrap gap-1.5 ps-5">
                <Toggle pressed={yes} describedBy={`${stopId}-c${i}`} onClick={() => setAnswers((p) => ({ ...p, [i]: true }))}>
                  داریم
                </Toggle>
                <Toggle pressed={no} dashed describedBy={`${stopId}-c${i}`} onClick={() => setAnswers((p) => ({ ...p, [i]: false }))}>
                  هنوز نه
                </Toggle>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Verdict (live copy and logic). */}
      <div aria-live="polite" className="relative grid gap-3 rounded-sr-row border border-sr-line-light bg-white p-4">
        <p className="text-xs font-bold text-sr-mulberry">آمادگی شما</p>
        <div className="h-3 overflow-hidden rounded-full bg-sr-blush">
          {/* Width is the one live exception to transform-only motion (spec §8). */}
          <div className="h-full bg-gradient-to-l from-sr-gold-dark to-sr-saffron transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(v.yes / total) * 100}%` }} />
        </div>
        <p className="text-xl font-black leading-[1.6] text-sr-mulberry sm:text-[22px]">{v.title}</p>
        <p className="text-sm leading-[1.9] text-sr-mulberry-ink">{v.body}</p>
      </div>

      <p className="relative text-xs leading-[1.85] text-sr-ink-muted">{programmeLabels.paperNote}</p>
    </div>
  );
}
