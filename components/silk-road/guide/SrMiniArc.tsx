'use client';
// ============================================================================
// Component: components/silk-road/guide/SrMiniArc.tsx
// The masthead's small route arc (spec 04 §5.1): the dotted gold line draws
// once and the traveller flies from the (unlabelled) origin to the destination
// in 1.6 s, then stops, because this page is for reading. Reduced motion: the
// line is whole and the dot sits on the destination from the start; without
// JS, the same. Decorative (aria-hidden).
// ============================================================================
import React, { useEffect, useId, useRef } from 'react';
import { arcD, arcPoint, travelEase, type ArcPath } from '@/lib/silk-road/arc';

/** The Stitch masthead arc, in its own 460 × 150 box. */
export const MINI_ARC: ArcPath = { from: { x: 410, y: 118 }, ctrl: { x: 240, y: 22 }, to: { x: 68, y: 64 } };
const BOX = { w: 460, h: 150 };
const pct = (p: { x: number; y: number }) => ({ left: (p.x / BOX.w) * 100, top: (p.y / BOX.h) * 100 });
const D = arcD(MINI_ARC);
const dot = 'absolute -translate-x-1/2 -translate-y-1/2 rounded-full';
const TRAVEL = 1600;

export default function SrMiniArc() {
  const mask = useId().replace(/:/g, '');
  const mover = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = mover.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const place = (t: number) => {
      const p = pct(arcPoint(MINI_ARC, t));
      el.style.left = `${p.left}%`;
      el.style.top = `${p.top}%`;
    };
    place(0);
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const x = Math.min(1, (now - start) / TRAVEL);
      place(travelEase(x));
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    const wait = setTimeout(() => (raf = requestAnimationFrame(tick)), 300);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(raf);
      place(1);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse" x="-10" y="-10" width={BOX.w + 20} height={BOX.h + 20}>
            {/* Dash in user units (the arc is 355 long; 360 covers it), not pathLength="1":
                at lg some engines stopped the reveal a third of the way (QA 04). */}
            <path d={D} strokeDasharray="360" fill="none" stroke="white" strokeWidth="20" className="animate-sr-draw [--sr-len:360] motion-reduce:animate-none" />
          </mask>
        </defs>
        <path d={D} mask={`url(#${mask})`} fill="none" strokeWidth="2" strokeDasharray="0.1 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-sr-saffron" />
      </svg>
      {/* Origin (410, 118): white, never labelled. */}
      <span className={`${dot} left-[89.13%] top-[78.67%] h-2 w-2 bg-white`} />
      {/* Destination (68, 64): gold dot in its ring. */}
      <span className={`${dot} left-[14.78%] top-[42.67%] h-6 w-6 border-[1.5px] border-sr-saffron/60`} />
      <span className={`${dot} left-[14.78%] top-[42.67%] h-2.5 w-2.5 bg-sr-saffron`} />
      <span ref={mover} className={`${dot} left-[14.78%] top-[42.67%] h-3 w-3 bg-sr-saffron shadow-[0_0_12px_theme(colors.sr.saffron/70%)]`} />
    </div>
  );
}
