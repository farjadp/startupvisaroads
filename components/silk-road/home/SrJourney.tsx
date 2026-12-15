'use client';

// ============================================================================
// Component: components/silk-road/home/SrJourney.tsx
// «ما دقیقاً چه کار می‌کنیم؟» as a road the reader travels by scrolling
// (Farjad's review, 14 Dec 2026): same five stops and copy, new visual.
//
//   Desktop (lg+): a sticky stage. The road winds down the start side and
//   draws itself as the page scrolls; a gold marker rides its tip. When the
//   marker reaches a stop, that stop lights up on the road and its card
//   (timing, title, «چه می‌آورید / چه می‌گیرید», link) fills the other side.
//   The stops on the road are buttons that scroll to their card, so the
//   keyboard reaches every stop.
//   Mobile: a straight road down the start edge of the list, drawn by scroll,
//   the marker on its tip; each stop lights as the marker reaches it. Every
//   row is open from the start at full height, so scrolling never shifts
//   the page (QA home-v4).
//   Reduced motion, or before scripts run: every stop shown and open, the
//   road fully drawn, no stage.
//
// One <ol> in every mode, so each stop's dt/dd and link are in the server
// HTML once. Positions that follow the scroll are motion values (style);
// everything else is Tailwind. Arithmetic: lib/silk-road/journey-road.ts.
// Copy: content/fa/silk-road-home.ts → journey.
// locale="en" (the English home, content/silk-road/home-en.ts): Latin step
// numbers, arrows and nudges that point right. Persian is the default.
// ============================================================================
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from '@/navigation';
import { toPersianDigits } from '@/lib/fa/format';
import { reachedIndex, scrollTargetFor, stopAt, stopThresholds } from '@/lib/silk-road/journey-road';
import type { JourneyStep } from '@/content/fa/silk-road-home';
import type { FaCta } from '@/lib/fa/content';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The road, in a 120 × 1000 box stretched to the stage: three easy bends, top to bottom. */
const ROAD = 'M60 0 C 112 110, 8 220, 60 330 S 112 550, 60 665 S 8 885, 60 1000';
const VB_W = 120;
const VB_H = 1000;

type Props = {
  steps: JourneyStep[];
  labels: { bring: string; get: string; list: string; stepOf: string };
  cta: FaCta;
  /** Digits and arrow direction; Persian when omitted. */
  locale?: 'fa' | 'en';
};

type Mode = 'static' | 'stage' | 'road';
type Pt = { x: number; y: number };

function useMode(): Mode {
  const reduced = useReducedMotion() === true;
  const [mode, setMode] = useState<Mode>('static');
  useEffect(() => {
    if (reduced) {
      setMode('static');
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const set = () => setMode(mq.matches ? 'stage' : 'road');
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, [reduced]);
  return mode;
}

const pct = (p: Pt) => ({ left: `${p.x}%`, top: `${p.y}%` });

export default function SrJourney({ steps, labels, cta, locale = 'fa' }: Props) {
  const en = locale === 'en';
  const digits = (v: string) => (en ? v : toPersianDigits(v));
  const Arrow = en ? ArrowRight : ArrowLeft;
  const nudge = en ? 'motion-safe:group-hover:translate-x-1' : 'motion-safe:group-hover:-translate-x-1';
  const mode = useMode();
  const n = steps.length;
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [active, setActive] = useState(n - 1);
  const [nodes, setNodes] = useState<Pt[]>([]);
  const [mark, setMark] = useState<Pt>({ x: 50, y: 0 });
  const [rowTops, setRowTops] = useState<number[]>([]);

  // Desktop: progress through the tall wrapper while the stage is pinned.
  const stage = useScroll({ target: wrapRef, offset: ['start start', 'end end'] });
  // Mobile: progress through the list as it passes the upper half of the screen.
  const road = useScroll({ target: listRef, offset: ['start 65%', 'end 55%'] });
  const progress = mode === 'stage' ? stage.scrollYProgress : road.scrollYProgress;
  const roadHeight = useTransform(road.scrollYProgress, (p) => `${Math.round(p * 1000) / 10}%`);

  // Stop positions on the drawn road, read from the path once it exists.
  useIsoLayout(() => {
    if (mode !== 'stage' || !pathRef.current) return;
    const path = pathRef.current;
    const len = path.getTotalLength();
    setNodes(
      steps.map((_, i) => {
        const pt = path.getPointAtLength(stopAt(i, n) * len);
        return { x: (pt.x / VB_W) * 100, y: (pt.y / VB_H) * 100 };
      }),
    );
  }, [mode, n, steps]);

  // Mobile thresholds: each row's top as a share of the list.
  useEffect(() => {
    if (mode !== 'road' || !listRef.current) return;
    const list = listRef.current;
    const measure = () => {
      const h = list.offsetHeight || 1;
      setRowTops(
        Array.from(list.children)
          .filter((c) => c.tagName === 'LI')
          .map((c) => Math.max(0, (c as HTMLElement).offsetTop / h - 0.02)),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [mode]);

  const place = useCallback(
    (p: number) => {
      if (mode === 'static') {
        setActive(n - 1);
        return;
      }
      setActive(reachedIndex(p, mode === 'stage' ? stopThresholds(n) : rowTops));
      if (mode === 'stage' && pathRef.current) {
        const len = pathRef.current.getTotalLength();
        const pt = pathRef.current.getPointAtLength(Math.min(1, Math.max(0, p)) * len);
        setMark({ x: (pt.x / VB_W) * 100, y: (pt.y / VB_H) * 100 });
      }
    },
    [mode, n, rowTops],
  );
  useMotionValueEvent(progress, 'change', place);
  useEffect(() => place(progress.get()), [place, progress]);

  const goTo = (i: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: scrollTargetFor(i, n, top, wrap.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  const isStage = mode === 'stage';
  const isRoad = mode === 'road';

  return (
    <div>
      {/* The stage is as tall as the scroll it takes to travel the road: about one screen per stop. */}
      <div ref={wrapRef} data-journey-mode={mode} className={isStage ? 'relative h-[500vh]' : 'relative'}>
        <div
          className={
            isStage ? 'sticky top-0 grid h-screen grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-stretch gap-20 py-[14vh]' : 'relative mx-auto max-w-3xl'
          }
        >
          {/* Desktop: the road, its stops and the marker. */}
          {isStage && (
            <div className="relative mx-auto h-full w-full max-w-[220px]">
              <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
                {/* The road bed, its dashed centre line, then the gold line that draws as you scroll. */}
                <path d={ROAD} fill="none" className="stroke-sr-mulberry/10" strokeWidth={26} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={ROAD} fill="none" className="stroke-sr-mulberry/30" strokeWidth={1.5} strokeDasharray="5 11" vectorEffect="non-scaling-stroke" />
                <motion.path
                  ref={pathRef}
                  d={ROAD}
                  fill="none"
                  className="stroke-sr-saffron"
                  strokeWidth={3}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  style={{ pathLength: stage.scrollYProgress }}
                />
              </svg>
              {/* The marker rides the tip of the drawn line, under the stops so it never covers a number (QA home-v4). */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sr-saffron shadow-[0_0_0_6px_theme(colors.sr.saffron/0.25)]"
                style={pct(mark)}
              />
              {nodes.map((p, i) => (
                <button
                  key={steps[i].title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={steps[i].title}
                  aria-current={i === active ? 'step' : undefined}
                  className={`group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${focusNavy}`}
                  style={pct(p)}
                >
                  <span
                    className={`grid size-10 place-items-center rounded-full border-2 font-sr text-sm font-black transition-[background-color,border-color,color,transform] duration-300 ${
                      i === active
                        ? 'scale-110 border-sr-saffron bg-sr-mulberry text-sr-saffron'
                        : i < active
                          ? 'border-sr-saffron bg-sr-blush text-sr-mulberry'
                          : 'border-sr-mulberry/25 bg-sr-blush text-sr-mulberry/75 group-hover:border-sr-mulberry/60'
                    }`}
                  >
                    {digits(String(i + 1))}
                  </span>
                </button>
              ))}
            </div>
          )}

          <ol ref={listRef} aria-label={labels.list} className={isStage ? 'relative grid items-center' : 'relative flex flex-col gap-9 ps-16'}>
            {/* Mobile and static: a straight road down the start edge; on mobile it draws with the scroll. */}
            {!isStage && (
              <>
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2 start-[21px] top-2 w-[6px] rounded-full bg-sr-mulberry/10" />
                <motion.span
                  aria-hidden="true"
                  className={`pointer-events-none absolute start-[23px] top-2 w-[2px] rounded-full bg-sr-saffron ${isRoad ? '' : 'bottom-2'}`}
                  style={isRoad ? { height: roadHeight } : undefined}
                >
                  {isRoad && (
                    <span className="absolute -bottom-2 start-1/2 size-4 -translate-x-1/2 rounded-full bg-sr-saffron shadow-[0_0_0_5px_theme(colors.sr.saffron/0.25)] rtl:translate-x-1/2" />
                  )}
                </motion.span>
              </>
            )}

            {steps.map((s, i) => {
              const lit = i <= active;
              const shown = isStage ? i === active : true;
              return (
                <li
                  key={s.title}
                  className={
                    isStage
                      ? `col-start-1 row-start-1 transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${shown ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-4 opacity-0'}`
                      : 'relative'
                  }
                >
                  {/* The stop on the mobile / static road. */}
                  {!isStage && (
                    <span
                      aria-hidden="true"
                      className={`absolute -start-16 top-0 grid size-12 place-items-center rounded-full border-2 font-sr text-lg font-black transition-colors duration-300 ${
                        lit ? 'border-sr-saffron bg-sr-mulberry text-sr-saffron' : 'border-sr-mulberry/20 bg-sr-blush text-sr-mulberry/45'
                      }`}
                    >
                      {digits(String(i + 1))}
                    </span>
                  )}
                  <div className={`flex min-w-0 flex-col ${isStage ? 'gap-4' : 'gap-2 pt-1.5'}`}>
                    <p className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-0.5 text-xs font-extrabold ${lit ? 'bg-white text-sr-gold-ink' : 'bg-white/60 text-sr-ink-muted'}`}>
                      {isStage && <span className="text-sr-mulberry/55">{digits(labels.stepOf.replace('{i}', String(i + 1)).replace('{n}', String(n)))}</span>}
                      {s.when}
                    </p>
                    <h3
                      className={`font-black transition-colors duration-300 ${isStage ? 'text-[clamp(32px,3.4vw,48px)] leading-[1.28] [text-wrap:balance]' : 'text-[19px] leading-[1.55]'} ${
                        lit ? 'text-sr-mulberry' : 'text-sr-mulberry/60'
                      }`}
                    >
                      {s.title}
                    </h3>
                    {/* Always open at full height and contrast (QA home-v4: opening rows in place shifted the page, mobile CLS 0.36). */}
                    <div className="grid grid-rows-[1fr]">
                      <div className="min-h-0 overflow-hidden">
                        <dl className={`flex flex-col ${isStage ? 'mt-2 max-w-[54ch] gap-5 border-t border-sr-saffron/50 pt-6 text-[17px] leading-[1.9]' : 'gap-2 text-[13.5px] leading-[1.85]'}`}>
                          <div>
                            <dt className="font-extrabold text-sr-mulberry">{labels.bring}</dt>
                            <dd className="text-sr-ink-muted">{s.bring}</dd>
                          </div>
                          <div>
                            <dt className="font-extrabold text-sr-mulberry">{labels.get}</dt>
                            <dd className="text-sr-mulberry-ink">{s.get}</dd>
                          </div>
                        </dl>
                        {s.link && (
                          <Link
                            href={s.link.href}
                            className={`group mt-3 inline-flex min-h-11 w-fit items-center gap-2 border-b border-sr-mulberry text-sm font-bold text-sr-mulberry transition-colors duration-200 hover:border-sr-saffron ${focusNavy}`}
                          >
                            {s.link.label}
                            <Arrow aria-hidden="true" className={`h-4 w-4 transition-transform duration-150 ${nudge}`} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* One action at the end of the road. */}
      <div className="mt-12 flex justify-center lg:justify-end">
        <Link
          href={cta.href}
          className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sr-mulberry px-7 font-black text-sr-parchment transition-colors duration-200 hover:bg-sr-mulberry-deep ${focusNavy}`}
        >
          {cta.label}
          <Arrow aria-hidden="true" className={`h-4 w-4 transition-transform duration-150 ${nudge}`} />
        </Link>
      </div>
    </div>
  );
}
