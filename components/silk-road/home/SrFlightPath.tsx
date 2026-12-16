'use client';

// ============================================================================
// Component: components/silk-road/home/SrFlightPath.tsx
// The hero's sweeping golden flight path, from the Stitch home frame's code
// (.sr-flight-band / .sr-flight-wrap / .sr-flight-svg / .sr-stop / #sr-pause):
// a curved SVG route (viewBox 1180×144, stretched to the width) with three
// stations, and a glowing gold dot that travels it right to left in 9 s,
// placed each frame with path.getPointAtLength — the same method as the
// design's script. The station the dot is passing turns its title saffron.
//
// Without JavaScript the route is drawn as is, the dot rests on the first
// station and that station is lit, so nothing depends on the script.
//
// The pause button («توقف حرکت» / «ادامهٔ حرکت», aria-pressed) stops the dot
// and, through data-motion on the hero section ([data-sr-hero]), the photo's
// slow zoom. With no choice made, prefers-reduced-motion decides (starts
// paused); a press wins either way (lib/silk-road/motion.ts).
//
// Below md the three stations stack down the start side on a dashed line
// and the SVG is hidden (no frame for phones in the design).
// Copy: content/fa/home.ts → hero.roadmap.steps (live), passed in.
//
// dir="ltr" (the English home): the same route, travelled left to right —
// the first station is the left one and the dot runs the path forwards.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { Compass, FileText, Mic, Pause, Play } from 'lucide-react';
import { FLIGHT_MS, flightStop, isMotionPaused, nextMotionChoice, type MotionChoice } from '@/lib/silk-road/motion';

type Step = { n: string; title: string; body: string; output: string };

const PATH = 'M 190 66 Q 390 12, 590 56 T 990 48';
/** The stations' points on the path (right to left), and their icons. */
const STATIONS = [
  { x: 990, y: 48, Icon: Compass },
  { x: 590, y: 56, Icon: FileText },
  { x: 190, y: 66, Icon: Mic },
];
/** Icon tops (md+) so each 34px icon sits centred on its station's point: y − 17. */
const ICON_TOP = ['md:mt-[31px]', 'md:mt-[39px]', 'md:mt-[49px]'];
/** Left to right: the same points, first station on the left; the icons stay with their step. */
const STATIONS_LTR = [
  { x: 190, y: 66, Icon: Compass },
  { x: 590, y: 56, Icon: FileText },
  { x: 990, y: 48, Icon: Mic },
];
const ICON_TOP_LTR = ['md:mt-[49px]', 'md:mt-[39px]', 'md:mt-[31px]'];

export default function SrFlightPath({
  steps,
  labels,
  head,
  dir = 'rtl',
}: {
  steps: Step[];
  labels: { pause: string; resume: string };
  /** The roadmap heading and intro (server-rendered), opposite the pause button. */
  head: React.ReactNode;
  /** Reading direction: ltr runs the route left to right. */
  dir?: 'rtl' | 'ltr';
}) {
  const ltr = dir === 'ltr';
  const stations = ltr ? STATIONS_LTR : STATIONS;
  const iconTop = ltr ? ICON_TOP_LTR : ICON_TOP;
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const elapsed = useRef(0);
  const lit = useRef(0);
  const [active, setActive] = useState(0);
  const [choice, setChoice] = useState<MotionChoice>('auto');
  const [reduced, setReduced] = useState(false);
  const paused = isMotionPaused(choice, reduced);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // The photo's slow zoom reads the same choice from the hero section, and
  // the skills ticker under the hero reads it from <html> (data-sr-motion),
  // so one press pauses every moving part of the home (WCAG 2.2.2).
  useEffect(() => {
    const hero = root.current?.closest<HTMLElement>('[data-sr-hero]');
    const html = document.documentElement;
    if (choice === 'auto') {
      hero?.removeAttribute('data-motion');
      html.removeAttribute('data-sr-motion');
    } else {
      hero?.setAttribute('data-motion', choice);
      html.setAttribute('data-sr-motion', choice);
    }
    return () => html.removeAttribute('data-sr-motion');
  }, [choice]);

  useEffect(() => {
    const path = track.current;
    const circle = dot.current;
    if (paused || !path || !circle || typeof path.getTotalLength !== 'function') return;
    const total = path.getTotalLength();
    let raf = 0;
    let start = 0;
    const tick = (ts: number) => {
      if (!start) start = ts - elapsed.current;
      elapsed.current = (ts - start) % FLIGHT_MS;
      const t = elapsed.current / FLIGHT_MS;
      const pt = path.getPointAtLength(total * (ltr ? t : 1 - t));
      circle.setAttribute('cx', pt.x.toFixed(1));
      circle.setAttribute('cy', pt.y.toFixed(1));
      const stop = flightStop(t);
      if (stop !== lit.current) {
        lit.current = stop;
        setActive(stop);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, ltr]);

  const PauseIcon = paused ? Play : Pause;

  return (
    <div ref={root} className="relative mx-auto max-w-[1180px]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3 md:mb-0">
        {/* .sr-pause-btn */}
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setChoice(nextMotionChoice(paused))}
          className="relative z-[3] inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-sr-night/[0.72] px-[14px] py-[6px] text-xs font-bold text-sr-parchment transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
        >
          <PauseIcon aria-hidden="true" className="h-3.5 w-3.5" />
          {paused ? labels.resume : labels.pause}
        </button>
        <div className="relative z-[3] min-w-0 text-end">{head}</div>
      </div>

      {/* .sr-flight-wrap: the 144px route, the stations under it (md+). */}
      <div className="relative md:min-h-[144px]">
        <svg
          viewBox="0 0 1180 144"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute inset-x-0 top-0 hidden h-[144px] w-full overflow-visible md:block"
        >
          <defs>
            <filter id="sr-saffron-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path ref={track} d={PATH} fill="none" strokeWidth="2" className="stroke-sr-saffron/[0.28]" />
          <path d={PATH} fill="none" strokeWidth="2.5" strokeDasharray="0.1 10" strokeLinecap="round" className="stroke-sr-saffron" />
          {stations.map((s) => (
            <circle key={s.x} cx={s.x} cy={s.y} r="5" className="fill-sr-saffron" />
          ))}
          <circle ref={dot} cx={stations[0].x} cy={stations[0].y} r="8" filter="url(#sr-saffron-glow)" className="fill-sr-saffron" />
        </svg>
        {/* Below md the route runs down the start side, through the icons. */}
        <div aria-hidden="true" className="absolute bottom-6 start-[17px] top-6 border-s-2 border-dashed border-sr-saffron/60 md:hidden" />

        {/* .sr-flight-stops */}
        <ol className="relative z-[2] grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => {
            const Icon = stations[i]?.Icon ?? Compass;
            const on = i === active;
            return (
              <li key={s.n} className="flex items-start gap-4 md:flex-col md:items-center md:gap-1 md:text-center">
                <span
                  aria-hidden="true"
                  className={`mb-1 grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full border border-sr-saffron/55 bg-sr-mulberry-deep/[0.85] text-sr-saffron ${iconTop[i] ?? ''}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 md:flex md:flex-col md:items-center md:gap-1">
                  <span className="text-[11px] font-bold leading-[1.6] text-sr-saffron-soft">{s.n}</span>
                  <h3 className={`text-[15px] font-black leading-[1.85] transition-colors duration-[350ms] motion-reduce:transition-none ${on ? 'text-sr-saffron' : 'text-sr-parchment'}`}>
                    {s.title}
                  </h3>
                  <p className="max-w-[34ch] text-xs leading-[1.85] text-white/[0.78]">{s.body}</p>
                  <p className="text-xs font-bold leading-[1.85] text-sr-saffron-soft">{s.output}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
