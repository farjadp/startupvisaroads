'use client';
// ============================================================================
// Component: components/silk-road/SrItinerary.tsx
// The itinerary (spec 05 §5.1, Stitch .hw-itinerary): n stops on a dotted
// gold track, one panel per stop, and the document sheet that fills up as
// the reader moves on. /fa/services has three stops, /fa/mentorship eight.
//
// - Tabs: role=tablist, roving tabindex, nextIndex(…, 'rtl'); selection
//   follows focus. Every panel is in the server HTML; inactive ones `hidden`.
// - Prev / next clamp; at an end aria-disabled (never `disabled`, which would
//   drop focus). Only prev / next announce, through one sr-only status node;
//   nothing is announced on first load.
// - The track is dotted ahead and solid gold behind (scaleX from stop 1 to
//   the selected stop, 450 ms; jumps under reduced motion).
// - Below the breakpoint the stops become a horizontal snap rail; the
//   selected stop scrolls into view (instant under reduced motion).
// Labels come from content/fa/silk-road-labels (functions cannot cross the
// server/client boundary, so `kind` picks the words).
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { ItineraryStop } from '@/lib/silk-road/itinerary';
import { nextIndex } from '@/lib/silk-road/keys';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { servicesLabels as L } from '@/content/fa/silk-road-labels';
import SrLatin from './guide/SrLatin';
import SrDocSheet from './SrDocSheet';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';

/** Progress of the solid gold segment, literal classes (3 or 8 stops). */
const PROGRESS: Record<number, string[]> = {
  3: ['scale-x-0', 'scale-x-50', 'scale-x-100'],
  8: ['scale-x-0', 'scale-x-[0.1429]', 'scale-x-[0.2857]', 'scale-x-[0.4286]', 'scale-x-[0.5714]', 'scale-x-[0.7143]', 'scale-x-[0.8571]', 'scale-x-100'],
};
/** The track runs from the first node's centre to the last one's. */
const TRACK_INSET: Record<number, string> = { 3: 'inset-x-[16.667%]', 8: 'inset-x-[6.25%]' };

export type ItinerarySheet = {
  title: string;
  titleAs: 'h2' | 'h3';
  titleId: string;
  intro?: string;
  items: string[];
  /** Mentorship: the live section's id (s3) on the sheet. */
  id?: string;
};

export default function SrItinerary({
  id,
  kind,
  eyebrow,
  heading,
  headingId,
  intro,
  stops,
  sheet,
  footnote,
  afterSheet,
}: {
  id: string;
  kind: 'services' | 'mentorship';
  eyebrow?: string;
  heading: string;
  headingId: string;
  intro?: string;
  stops: ItineraryStop[];
  sheet: ItinerarySheet;
  footnote?: string;
  /** Rendered under the sheet's stage (mentorship: the live callout). */
  afterSheet?: React.ReactNode;
}) {
  const n = stops.length;
  const weeks = kind === 'mentorship';
  const [sel, setSel] = useState(0);
  const [fresh, setFresh] = useState<number[]>([]);
  const [announce, setAnnounce] = useState('');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const goRef = useRef<(i: number) => void>(() => {});
  const reduced = useReducedMotion() === true;
  const wide = n <= 3 ? 'lg' : 'xl';

  const go = (i: number, opts: { focus?: boolean; speak?: boolean } = {}) => {
    if (i === sel) return;
    const before = new Set(stops[sel].ticks);
    setFresh(stops[i].ticks.filter((k) => !before.has(k)));
    setSel(i);
    const tab = tabs.current[i];
    if (opts.focus) tab?.focus();
    tab?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    if (opts.speak) {
      const t = fa(String(i + 1));
      const total = fa(String(n));
      setAnnounce(weeks ? L.announceWeek(t, total, stops[i].label) : L.announce(t, total, stops[i].label));
    }
  };

  goRef.current = (i: number) => go(i);
  // Find-in-page reveals a hidden="until-found" panel: select its stop.
  useEffect(() => {
    const els = panels.current;
    const off = els.map((el, i) => {
      if (!el) return () => {};
      const h = () => goRef.current(i);
      el.addEventListener('beforematch', h);
      return () => el.removeEventListener('beforematch', h);
    });
    return () => off.forEach((f) => f());
  }, []);
  // React 19.2 renders hidden="until-found" as hidden="": after each change of
  // stop, closed panels get the real value so find-in-page can reach them.
  useEffect(() => {
    panels.current.forEach((el, i) => {
      if (el && i !== sel) el.setAttribute('hidden', 'until-found');
    });
  }, [sel]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = nextIndex(i, e.key, n, 'rtl');
    if (next === null) return;
    e.preventDefault();
    go(next, { focus: true });
  };

  const step = (d: -1 | 1) => {
    const i = sel + d;
    if (i < 0 || i >= n) return;
    go(i, { speak: true });
  };

  const stepper = (cls: string) => (
    <div role="group" aria-label={L.stepper} className={`flex gap-2 ${cls}`}>
      {([-1, 1] as const).map((d) => {
        const off = d === -1 ? sel === 0 : sel === n - 1;
        const label = d === -1 ? (weeks ? L.prevWeek : L.prev) : weeks ? L.nextWeek : L.next;
        return (
          <button
            key={d}
            type="button"
            aria-disabled={off || undefined}
            onClick={() => step(d)}
            className={`inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-sr-control-edge bg-sr-blush-tint px-5 text-[13px] font-extrabold text-sr-mulberry transition-colors duration-150 md:flex-none ${focusNavy} ${
              off ? 'cursor-not-allowed opacity-45' : 'hover:bg-white'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );

  const cur = stops[sel];
  const sheetKicker = weeks ? L.sheetKickerWeek(fa(String(sel + 1)), fa(String(n))) : L.sheetKicker(fa(String(sel + 1)), fa(String(n)));

  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24 bg-white px-5 pb-14 pt-[46px] md:px-8 lg:px-[5.5%]">
      <div className="mx-auto max-w-sr-programme">
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-[62ch]">
            {eyebrow && <p className="text-xs font-extrabold text-sr-gold-ink">{eyebrow}</p>}
            <h2 id={headingId} className="mt-1 text-[clamp(26px,3vw,36px)] font-black leading-[1.25] text-sr-mulberry">
              {heading}
            </h2>
            {intro && (
              <p className="mt-3 text-[15px] leading-[1.85] text-sr-mulberry-ink">
                <SrLatin text={intro} />
              </p>
            )}
          </div>
          {stepper('hidden shrink-0 md:flex')}
        </div>

        {/* Stops */}
        <div className="relative pb-[26px] pt-[14px]">
          <div aria-hidden="true" className={`pointer-events-none absolute top-[57px] z-10 hidden h-0.5 ${TRACK_INSET[n] ?? 'inset-x-[10%]'} ${wide === 'lg' ? 'lg:block' : 'xl:block'}`}>
            <svg viewBox="0 0 1000 2" preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
              <path d="M 1000 1 L 0 1" fill="none" strokeWidth="2" strokeDasharray="0.1 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-sr-saffron" />
            </svg>
            <span className={`absolute inset-0 origin-right bg-sr-saffron transition-transform duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${PROGRESS[n]?.[sel] ?? ''}`} />
            <span className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sr-saffron" />
          </div>
          <div
            role="tablist"
            aria-label={weeks ? L.tablistWeeks : L.tablist}
            className={`-mx-5 flex snap-x snap-mandatory gap-[14px] overflow-x-auto px-5 pb-2 [scrollbar-width:thin] md:-mx-8 md:px-8 ${
              wide === 'lg' ? 'lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0' : 'xl:mx-0 xl:grid xl:grid-cols-8 xl:overflow-visible xl:px-0 xl:pb-0'
            }`}
          >
            {stops.map((s, i) => {
              const on = i === sel;
              return (
                <button
                  key={s.key}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-controls={`${id}-panel-${i}`}
                  aria-selected={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => go(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`relative flex w-[140px] shrink-0 snap-center flex-col items-center gap-2.5 rounded-sr-panel border-[1.5px] px-3 pb-4 pt-[14px] text-center transition-[background-color,border-color,box-shadow] duration-150 md:w-[168px] ${
                    wide === 'lg' ? 'lg:w-auto' : 'xl:w-auto'
                  } ${focusNavy} ${
                    on
                      ? 'border-sr-saffron bg-sr-blush shadow-[0_10px_24px_theme(colors.sr.mulberry/8%)]'
                      : 'border-sr-line-light bg-white hover:bg-sr-blush-tint'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`relative z-20 grid h-12 w-12 place-items-center rounded-full border-2 transition-colors duration-150 motion-reduce:transition-none md:h-14 md:w-14 ${
                      on ? 'border-sr-mulberry bg-sr-mulberry text-sr-saffron ring-[6px] ring-sr-saffron/[0.22]' : 'border-sr-line-light bg-white text-sr-gold-dark'
                    }`}
                  >
                    {/* 26px numeral: sr-gold-dark is allowed only at ≥24px (AA large). */}
                    <span className={`font-sr-num text-[24px] font-black leading-none md:text-[26px] ${on ? 'text-sr-saffron' : 'text-sr-gold-dark'}`}>{fa(String(s.num))}</span>
                  </span>
                  <span className="text-[15px] font-black leading-[1.35] text-sr-mulberry">
                    <SrLatin text={s.label} />
                  </span>
                  <span className="text-xs leading-[1.5] text-sr-ink-muted">
                    <SrLatin text={s.sub} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {stepper('mt-2 md:hidden')}

        <p role="status" className="sr-only">
          {announce}
        </p>

        {/* Spread: the stop's panel, then the sheet. */}
        <div className="mt-6 grid grid-cols-1 gap-9 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-5 md:rounded-sr-board md:p-8 lg:grid-cols-[1.05fr_.95fr]">
          <div className="min-w-0">
            {stops.map((s, i) => (
              <div
                key={s.key}
                id={`${id}-panel-${i}`}
                role="tabpanel"
                aria-labelledby={`${id}-tab-${i}`}
                // Inactive panels stay in the HTML and in find-in-page (spec 05 §5.1).
                // React 19.2 prints hidden="" for 'until-found'; the effect above upgrades it.
                hidden={i !== sel}
                ref={(el) => {
                  panels.current[i] = el;
                }}
                tabIndex={0}
                className={`rounded-sr-card ${focusNavy} ${i === sel ? 'motion-safe:animate-sr-panel' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-sr-card bg-sr-mulberry font-sr-num text-[22px] font-black text-sr-saffron">
                    {fa(String(s.num))}
                  </span>
                  <h3 className="text-2xl font-black leading-[1.4] text-sr-mulberry">
                    {weeks && <span className="sr-only">{s.stamp} — </span>}
                    <SrLatin text={s.label} />
                  </h3>
                </div>
                {s.lead && (
                  <p className="mt-3 text-[15px] leading-[1.85] text-sr-mulberry-ink">
                    <SrLatin text={s.lead} />
                  </p>
                )}
                <dl className="mt-[18px] flex flex-col gap-[14px]">
                  <div className="grid grid-cols-1 gap-1 rounded-sr-card border border-sr-line-light bg-white px-[18px] py-[14px] md:grid-cols-[112px_minmax(0,1fr)] md:gap-[14px] lg:grid-cols-[128px_minmax(0,1fr)]">
                    <dt className="text-[13px] font-black text-sr-gold-ink">{L.rowTeam}</dt>
                    <dd className="m-0 text-[14.5px] leading-[1.75] text-sr-mulberry-ink">
                      <SrLatin text={s.team} />
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 rounded-sr-card border border-sr-saffron/70 bg-sr-paper-warm px-[18px] py-[14px] md:grid-cols-[112px_minmax(0,1fr)] md:gap-[14px] lg:grid-cols-[128px_minmax(0,1fr)]">
                    <dt className="text-[13px] font-black text-sr-mulberry">{L.rowOutput}</dt>
                    <dd className="m-0 text-[14.5px] font-bold leading-[1.75] text-sr-mulberry-ink">
                      <SrLatin text={s.output} />
                      {s.outputNote && (
                        <span className="mt-1 block font-normal">
                          <SrLatin text={s.outputNote} />
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
            {footnote && <p className="mt-5 text-[12.5px] leading-[1.8] text-sr-ink-muted">{footnote}</p>}
          </div>

          <div id={sheet.id} className="min-w-0 scroll-mt-24">
            <SrDocSheet
              kicker={sheetKicker}
              title={sheet.title}
              titleAs={sheet.titleAs}
              titleId={sheet.titleId}
              intro={sheet.intro}
              items={sheet.items}
              ticked={cur.ticks}
              fresh={fresh}
              stamp={cur.stamp}
              press={sel === n - 1}
              foot={[L.sheetBrand, sheetKicker]}
              shuffle={sel}
            />
            {afterSheet}
          </div>
        </div>
      </div>
    </section>
  );
}
