// ============================================================================
// Component: components/silk-road/SrDocSheet.tsx
// The document sheet of the itinerary (spec 05 §5.2, Stitch .hw-doc): a paper
// on a blush stage, two back sheets turned −2.2° and +1.6°, a paperclip over
// the top edge at the start, an ink stamp at the end, a checklist that ticks
// as the reader moves through the stops, and a dashed foot.
//
// No hooks: SrItinerary passes the ticked items. `shuffle` changes on every
// stop change so the back sheets nudge and settle once (CSS, transform only;
// static under reduced motion). A newly ticked box fills and its ✓ draws,
// 60 ms apart. The list is a real <ul>; ticks are visual only.
// ============================================================================
import React from 'react';
import SrStamp from './SrStamp';
import SrLatin from './guide/SrLatin';

/** Stitch's paperclip wire, 32 × 54. */
const CLIP = 'M10 14V38C10 43.5228 14.4772 48 20 48C25.5228 48 30 43.5228 30 38V11C30 6.58172 26.4183 3 22 3C17.5817 3 14 6.58172 14 11V35C14 37.7614 16.2386 40 19 40C21.7614 40 24 37.7614 24 35V15';

const STAGGER = ['[animation-delay:0ms]', '[animation-delay:60ms]', '[animation-delay:120ms]', '[animation-delay:180ms]', '[animation-delay:240ms]'];

export type DocSheetProps = {
  kicker: string;
  title: string;
  titleAs: 'h2' | 'h3';
  titleId: string;
  intro?: string;
  items: string[];
  /** Indices of the ticked items. */
  ticked: number[];
  /** Indices ticked by the current stop (they animate in). */
  fresh?: number[];
  stamp?: string;
  /** Press the stamp (the last stop). */
  press?: boolean;
  foot: [string, string];
  /** Changes on every stop change: the back sheets nudge once. */
  shuffle?: string | number;
};

export default function SrDocSheet({ kicker, title, titleAs: Title, titleId, intro, items, ticked, fresh = [], stamp, press = false, foot, shuffle }: DocSheetProps) {
  const on = new Set(ticked);
  const isNew = new Set(fresh);
  return (
    <div className="relative rounded-sr-panel bg-sr-blush px-5 pb-6 pt-7 md:px-7 md:pt-[30px]">
      {/* Back sheets (decorative). */}
      <div
        key={`a-${shuffle}`}
        aria-hidden="true"
        className="absolute inset-x-[14px] bottom-[14px] top-[18px] rounded-sr-row bg-white/[0.72] [--sr-r2:-2.8deg] [--sr-r:-2.2deg] [transform:rotate(-2.2deg)] motion-safe:animate-sr-nudge md:bottom-[22px] md:end-[30px] md:start-[26px] md:top-[26px]"
      />
      <div
        key={`b-${shuffle}`}
        aria-hidden="true"
        className="absolute inset-x-[14px] bottom-[12px] top-[20px] rounded-sr-row bg-white/[0.52] [--sr-r2:2.2deg] [--sr-r:1.6deg] [transform:rotate(1.6deg)] motion-safe:animate-sr-nudge md:bottom-5 md:end-[26px] md:start-[30px] md:top-7"
      />

      <div className="relative flex flex-col gap-[14px] rounded-sr-row border border-sr-line-light bg-white px-6 pb-5 pt-6 shadow-sr-sheet">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 32 54" className="absolute -top-3 start-[26px] h-[54px] w-8" fill="none">
          <path d={CLIP} strokeWidth="2.4" strokeLinecap="round" className="stroke-sr-gold-dark" />
        </svg>
        {stamp && (
          <div className="absolute end-[18px] top-[18px]">
            <SrStamp key={`${stamp}-${press}`} look="ink" press={press} className="text-[11px] md:text-[12px]">
              {stamp}
            </SrStamp>
          </div>
        )}

        <div className="border-b-[1.5px] border-sr-saffron pb-3 ps-9 pe-16 md:pe-[72px]">
          <p className="text-[11px] font-extrabold text-sr-ink-muted">{kicker}</p>
          <Title id={titleId} className="mt-1 text-lg font-black leading-[1.5] text-sr-mulberry">
            {title}
          </Title>
        </div>
        {intro && (
          <p className="text-[13px] leading-[1.75] text-sr-mulberry-ink">
            <SrLatin text={intro} />
          </p>
        )}

        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {items.map((it, k) => {
            const t = on.has(k);
            const anim = t && isNew.has(k) ? `motion-safe:animate-sr-card-in ${STAGGER[Math.min([...isNew].indexOf(k), 4)]}` : '';
            return (
              <li key={k} className="flex items-start gap-2.5 text-[12.5px] font-bold leading-[1.7] text-sr-mulberry">
                <span
                  key={`${k}-${t}`}
                  aria-hidden="true"
                  className={`mt-[3px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[4px] border transition-colors duration-150 ${
                    t ? 'border-sr-mulberry bg-sr-mulberry' : 'border-sr-control-edge bg-white'
                  } ${anim}`}
                >
                  {t && (
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
                      <path d="M2 6.5 5 9.2 10 3" pathLength={1} strokeDasharray="1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`stroke-sr-saffron ${isNew.has(k) ? 'motion-safe:animate-sr-tick' : ''}`} />
                    </svg>
                  )}
                </span>
                <span className="min-w-0">
                  <SrLatin text={it} />
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between gap-3 border-t border-dashed border-sr-line-light pt-3 text-[11px] text-sr-ink-muted">
          <span dir="ltr">{foot[0]}</span>
          <span>{foot[1]}</span>
        </div>
      </div>
    </div>
  );
}
