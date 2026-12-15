'use client';

// ============================================================================
// Component: components/silk-road/guide/SrArrivalArc.tsx
// The programme hero's arrival arc, from the Stitch frame's .fi-hero-arc and
// its script (part 1): a dotted gold quadratic across the bottom of the
// hero, a white origin dot, a gold destination with a halo, and a gold dot
// that travels the path, placed with the curve's own point formula.
//
// Changes from Stitch, on purpose (spec 03 §5.2, §12.1):
//   · ONE pass, then a landing: the dot flies origin → destination once
//     (600 ms wait, 4.2 s, 3.2 s on phones, the shell's srTravel curve), a
//     ring opens and fades over the destination, and the dot rests there.
//     The design's endless 8 s loop would need a pause button (WCAG 2.2.2).
//   · The SVG is stretched to the width (preserveAspectRatio none), so it
//     holds only the path (non-scaling stroke). The dots are HTML placed by
//     percentage, so they stay round at every width.
//   · The path draws itself from the origin once (a mask, dash offset).
//   · The destination carries the country's Persian name; the origin is
//     never labelled (standing rule: no country of departure).
// Without JS, and under reduced motion, the dot is drawn on the destination
// and the path is whole. Decorative: aria-hidden.
// ============================================================================
import React, { useEffect, useId, useRef, useState } from 'react';
import { ARC, ARC_TIMING, arcD, arcPoint, toPercent, travelEase } from '@/lib/silk-road/arc';

const D = arcD(ARC);
const dot = 'absolute -translate-x-1/2 -translate-y-1/2 rounded-full';

/**
 * `mirror` (the English v2 guide, left to right): the same arc flipped, so the
 * traveller leaves from the left and lands on the right, the way the line reads.
 */
export default function SrArrivalArc({ destination, mirror = false }: { destination?: string; mirror?: boolean }) {
  const mask = useId().replace(/:/g, '');
  const mover = useRef<HTMLSpanElement>(null);
  const [landed, setLanded] = useState(false);
  // The destination: (240, 46) → 16.67% from the left; mirrored, 83.33%.
  const at = mirror ? 'left-[83.33%]' : 'left-[16.67%]';

  useEffect(() => {
    const el = mover.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const travel = window.matchMedia('(min-width: 768px)').matches ? ARC_TIMING.travel : ARC_TIMING.travelPhone;
    const place = (t: number) => {
      const p = toPercent(arcPoint(ARC, t));
      el.style.left = `${mirror ? 100 - p.left : p.left}%`;
      el.style.top = `${p.top}%`;
    };
    place(0);
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const x = Math.min(1, (now - start) / travel);
      place(travelEase(x));
      if (x < 1) raf = requestAnimationFrame(tick);
      else setLanded(true);
    };
    const wait = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, ARC_TIMING.delay);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(raf);
      place(1);
    };
  }, [mirror]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 z-0 h-16 md:bottom-[22px] md:h-[88px] lg:h-[108px]">
      <svg
        viewBox="0 0 1440 108"
        preserveAspectRatio="none"
        focusable="false"
        className={`absolute inset-0 h-full w-full overflow-visible${mirror ? ' -scale-x-100' : ''}`}
      >
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="-20" width="1440" height="148">
            {/* Grows from the origin once: pathLength 1, dash offset 1 → 0. */}
            <path d={D} pathLength={1} strokeDasharray="1" fill="none" stroke="white" strokeWidth="24" className="animate-sr-route motion-reduce:animate-none" />
          </mask>
        </defs>
        <path
          d={D}
          mask={`url(#${mask})`}
          fill="none"
          strokeWidth="2.2"
          strokeDasharray="0.1 9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-sr-saffron"
        />
      </svg>

      {/* Origin: white, never labelled. (1180, 84) → 81.94%, 77.78% */}
      <span className={`${dot} ${mirror ? 'left-[18.06%]' : 'left-[81.94%]'} top-[77.78%] h-[9px] w-[9px] bg-white`} />

      {/* Destination (240, 46) → 16.67%, 42.59%: gold dot, its halo, the landing ring and the place name. */}
      <span className={`${dot} ${at} top-[42.59%] h-[26px] w-[26px] border-[1.5px] border-sr-saffron/35`} />
      {landed && <span className={`${dot} ${at} top-[42.59%] h-[26px] w-[26px] animate-sr-halo border-[1.5px] border-sr-saffron`} />}
      <span className={`${dot} ${at} top-[42.59%] h-[11px] w-[11px] bg-sr-saffron`} />
      {destination && (
        <span className={`absolute ${at} top-[42.59%] hidden -translate-x-1/2 -translate-y-[calc(100%+16px)] whitespace-nowrap text-xs font-bold text-sr-saffron-soft md:block`}>
          {destination}
        </span>
      )}

      {/* The traveller: rests on the destination until the script flies it. */}
      <span ref={mover} className={`${dot} ${at} top-[42.59%] h-3 w-3 bg-sr-saffron shadow-[0_0_14px_theme(colors.sr.saffron/70%)]`} />
    </div>
  );
}
