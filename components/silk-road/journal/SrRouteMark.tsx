// ============================================================================
// Component: components/silk-road/journal/SrRouteMark.tsx
// The magazine's ex-libris mark (spec 09 creative 4): the logo's route
// grammar in 132×22 — a navy origin dot at the start (right), a dashed gold
// arc drawn right to left, and the gold destination dot with its halo at the
// end (left). `draw` draws it once (900 ms) and fades the halo in after;
// under reduced motion it is whole from the start. Decorative: aria-hidden.
// `stations` puts small dots along the arc (spec 11 creative 2), `lit` the
// index of the one shown gold.
// ============================================================================
import React, { useId } from 'react';

const ARC = 'M 124 15 Q 80 0 12 12';

/** Points along the arc, right to left, for up to six stations (as % of the 132×22 box). */
const STATIONS = [
  ['left-[79%]', 'top-[36%]'],
  ['left-[67%]', 'top-[25%]'],
  ['left-[55%]', 'top-[20%]'],
  ['left-[43%]', 'top-[21%]'],
  ['left-[31%]', 'top-[29%]'],
  ['left-[20%]', 'top-[41%]'],
] as const;

export default function SrRouteMark({
  className = '',
  draw = false,
  tone = 'light',
  stations = 0,
  lit = -1,
}: {
  className?: string;
  draw?: boolean;
  /** `light`: navy origin on pale/white; `dark`: white origin on navy. */
  tone?: 'light' | 'dark';
  stations?: number;
  lit?: number;
}) {
  const mask = `rm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <span aria-hidden="true" className={`pointer-events-none relative block ${className}`}>
      <svg viewBox="0 0 132 22" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
        {draw && (
          <defs>
            <mask id={mask} maskUnits="userSpaceOnUse" x="-6" y="-6" width="144" height="34">
              <path d={ARC} strokeDasharray="130" fill="none" stroke="white" strokeWidth="10" className="animate-sr-draw [--sr-len:130] [animation-delay:100ms] [animation-duration:900ms] motion-reduce:animate-none" />
            </mask>
          </defs>
        )}
        <path d={ARC} mask={draw ? `url(#${mask})` : undefined} fill="none" strokeWidth="2" strokeDasharray="0.1 6" strokeLinecap="round" className="stroke-sr-saffron" />
      </svg>
      <span className={`absolute left-[93.9%] top-[68%] h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full ${tone === 'dark' ? 'bg-white' : 'bg-sr-navy'}`} />
      {Array.from({ length: Math.min(stations, STATIONS.length) }, (_, i) => (
        <span
          key={i}
          className={`absolute ${STATIONS[i][0]} ${STATIONS[i][1]} h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[transform,background-color] duration-[250ms] motion-reduce:transition-none ${
            lit === i ? 'scale-100 bg-sr-saffron' : `scale-[0.8] ${tone === 'dark' ? 'bg-white/70' : 'bg-sr-navy/60'}`
          }`}
        />
      ))}
      <span className="absolute left-[9.1%] top-[54.5%] -translate-x-1/2 -translate-y-1/2">
        <span className={`grid h-[17px] w-[17px] place-items-center rounded-full border-[1.5px] border-sr-saffron/40 ${draw ? 'motion-safe:animate-sr-fade motion-safe:[animation-delay:800ms]' : ''}`}>
          <span className="h-[7px] w-[7px] rounded-full bg-sr-saffron" />
        </span>
      </span>
    </span>
  );
}
