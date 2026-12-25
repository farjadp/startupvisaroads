'use client';
// ============================================================================
// Component: components/silk-road/seasonal/SrChristmas.tsx
// The English site's holiday layer (lib/christmas.ts), on until 14 Jan 2027,
// in the site's own navy and gold:
//   d  string lights: a thin wire of gold bulbs hangs under the header
//   e  boarding pass: a holiday ticket card with Santa's sleigh crossing the
//      moon, bottom corner, closable (Farjad's pick, 24 Dec 2026)
//   f  night sky: gold stars twinkle over the top of the page, a rare shooting star
// Decided in the browser, so cached pages switch off on the day too; the
// server renders nothing. Decorative parts are aria-hidden with no pointer
// events; motion stops under reduced motion.
// ============================================================================
import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { christmasVariant, type ChristmasVariant } from '@/lib/christmas';

const PASS_KEY = 'vr_holiday_pass_closed';

// Literal class strings, so Tailwind keeps them. The bulbs follow the wire's
// wave: four heights per wave, two waves across the page.
const BULB_DROP = ['translate-y-[3px]', 'translate-y-[10px]', 'translate-y-[16px]', 'translate-y-[10px]'];
const BULB_DELAY = ['[animation-delay:0s]', '[animation-delay:-0.7s]', '[animation-delay:-1.4s]', '[animation-delay:-2.1s]', '[animation-delay:-2.8s]'];
const STARS = [
  'left-[6%] top-[120px] [animation-delay:-0.4s]',
  'left-[14%] top-[210px] [animation-delay:-2.1s]',
  'left-[23%] top-[150px] [animation-delay:-1.3s]',
  'left-[31%] top-[260px] [animation-delay:-3.2s]',
  'left-[44%] top-[110px] [animation-delay:-0.9s]',
  'left-[57%] top-[190px] [animation-delay:-2.7s]',
  'left-[66%] top-[130px] [animation-delay:-1.6s]',
  'left-[74%] top-[240px] [animation-delay:-0.2s]',
  'left-[83%] top-[160px] [animation-delay:-3.6s]',
  'left-[92%] top-[220px] [animation-delay:-1.1s]',
  'left-[38%] top-[320px] [animation-delay:-2.4s]',
  'left-[88%] top-[330px] [animation-delay:-0.7s]',
];

function StringLights() {
  const bulbs = Array.from({ length: 33 }, (_, i) => i);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[72px] z-40 h-8 md:top-[78px]">
      <svg viewBox="0 0 1000 30" preserveAspectRatio="none" className="absolute inset-0 h-6 w-full">
        <path d="M0 4 Q 62.5 34 125 4 T 250 4 T 375 4 T 500 4 T 625 4 T 750 4 T 875 4 T 1000 4" stroke="#C9A35C" strokeOpacity="0.5" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-between">
        {bulbs.map((i) => (
          <span
            key={i}
            className={`h-[7px] w-[7px] rounded-full bg-sr-gold shadow-[0_0_8px_2px_rgba(201,163,92,0.6)] animate-sr-twinkle motion-reduce:animate-none ${BULB_DROP[i % 4]} ${BULB_DELAY[i % BULB_DELAY.length]}`}
          />
        ))}
      </div>
    </div>
  );
}

function SleighSilhouette() {
  // Santa's sleigh and three reindeer in gallop, crossing the moon, in gold.
  return (
    <svg viewBox="0 0 320 96" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <g id="vr-reindeer">
          <path d="M0 0 C 6 -6, 22 -6, 28 -1 C 30 1, 28 5, 24 5 C 16 6, 6 6, 2 4 C -1 3, -1 1, 0 0 Z" stroke="none" />
          <path d="M25 -1 C 28 -5, 31 -9, 33 -12" fill="none" strokeWidth="4" />
          <path d="M31 -13 C 33 -16, 38 -15, 40 -12 C 38 -11, 35 -10, 33 -10 Z" stroke="none" />
          <path d="M32 -14 L 30 -21 M30 -18 L 26 -20 M31 -20 L 29 -24 M34 -14 L 37 -21 M36 -18 L 40 -20" fill="none" strokeWidth="1" />
          <path d="M23 4 L 30 9 L 34 8 M20 5 L 25 11 M6 5 L -1 9 L -4 13 M3 4 L -3 6 L -7 5" fill="none" strokeWidth="1.6" />
          <path d="M1 0 L -3 -2" fill="none" strokeWidth="1.6" />
        </g>
      </defs>
      <circle cx="236" cy="44" r="30" fill="#F2E9D2" fillOpacity="0.1" />
      <circle cx="236" cy="44" r="22" fill="#F2E9D2" fillOpacity="0.2" />
      <g className="animate-sr-drift motion-reduce:animate-none" fill="#C9A35C" stroke="#C9A35C" strokeLinecap="round" strokeLinejoin="round">
        <use href="#vr-reindeer" transform="translate(110 40)" />
        <use href="#vr-reindeer" transform="translate(150 34)" />
        <use href="#vr-reindeer" transform="translate(190 28)" />
        <path d="M98 57 C 104 54, 108 49, 112 44" fill="none" strokeWidth="0.8" />
        <path d="M44 56 C 46 48, 52 44, 60 44 L 86 44 C 90 44, 92 48, 90 54 C 88 60, 82 62, 74 62 L 52 62 C 47 62, 44 60, 44 56 Z" stroke="none" />
        <path d="M40 66 L 86 66 C 94 66, 98 62, 98 57" fill="none" strokeWidth="1.6" />
        <path d="M52 62 L 50 66 M78 62 L 80 66" fill="none" strokeWidth="1.4" />
        <circle cx="51" cy="40" r="7.5" stroke="none" />
        <path d="M64 44 C 64 36, 68 30, 74 30 C 79 30, 81 35, 80 44 Z" stroke="none" />
        <circle cx="74" cy="27" r="4" stroke="none" />
        <path d="M73 24 C 74 18, 78 15, 83 17 C 81 19, 79 22, 77 24 Z" stroke="none" />
        <circle cx="84" cy="17" r="1.6" stroke="none" />
        <path d="M79 36 L 86 47" fill="none" strokeWidth="1.6" />
      </g>
      <g fill="#F2E9D2">
        <circle cx="28" cy="18" r="0.9" /><circle cx="140" cy="10" r="0.7" /><circle cx="296" cy="20" r="0.8" /><circle cx="300" cy="78" r="0.7" /><circle cx="18" cy="80" r="0.7" />
      </g>
    </svg>
  );
}

function BoardingPass() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let closed = false;
    try {
      closed = window.localStorage.getItem(PASS_KEY) === '1';
    } catch {
      closed = false;
    }
    if (closed) return;
    const t = window.setTimeout(() => setOpen(true), 2500);
    return () => window.clearTimeout(t);
  }, []);
  if (!open) return null;
  const close = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(PASS_KEY, '1');
    } catch {
      // Storage blocked: it stays closed for this page view.
    }
  };
  return (
    <aside aria-label="Season's greetings" className="fixed bottom-20 left-4 z-40 w-[320px] max-w-[calc(100vw-2rem)] animate-sr-fade overflow-hidden rounded-sr-card border border-sr-gold/50 bg-sr-mulberry text-sr-parchment shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] md:bottom-6 md:left-6">
      <div className="border-b border-dashed border-sr-gold/30 bg-sr-mulberry-deep px-2 pt-2">
        <SleighSilhouette />
      </div>
      <div className="flex">
        <div className="flex-1 p-4">
          <p className="font-sr-num text-[11px] uppercase tracking-[0.18em] text-sr-gold">Boarding pass · VR 2027</p>
          <p className="mt-2 text-[15px] font-bold leading-snug">Season&rsquo;s greetings from the VisaRoads team.</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            <dt className="text-white/60">Departure</dt>
            <dt className="text-white/60">Destination</dt>
            <dd className="font-bold">January 2027</dd>
            <dd className="font-bold">Your next chapter</dd>
          </dl>
        </div>
        <div className="relative flex w-12 flex-col items-center justify-between border-l border-dashed border-sr-gold/40 py-3">
          <button type="button" onClick={close} aria-label="Close" className="rounded-full p-1 text-white/70 transition-colors hover:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-gold">
            <X size={16} aria-hidden="true" />
          </button>
          <span aria-hidden="true" className="text-[18px] text-sr-gold">✦</span>
          <span aria-hidden="true" className="h-8 w-6 bg-[repeating-linear-gradient(90deg,rgba(242,233,210,0.8)_0_2px,transparent_2px_4px)]" />
        </div>
      </div>
    </aside>
  );
}

function NightSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[420px] overflow-hidden">
      {STARS.map((cls, i) => (
        <span key={i} className={`absolute text-[11px] text-sr-gold animate-sr-twinkle motion-reduce:animate-none ${cls}`}>✦</span>
      ))}
      <span className="absolute left-[60%] top-[90px] h-px w-28 bg-gradient-to-r from-transparent via-sr-gold to-transparent opacity-0 animate-sr-shooting motion-reduce:hidden" />
    </div>
  );
}

export default function SrChristmas() {
  const [variant, setVariant] = useState<ChristmasVariant | null>(null);
  useEffect(() => {
    setVariant(christmasVariant(Date.now(), new URLSearchParams(window.location.search).get('xmas'), process.env.NODE_ENV === 'production'));
  }, []);
  if (!variant) return null;
  if (variant === 'd') return <StringLights />;
  if (variant === 'e') return <BoardingPass />;
  return <NightSky />;
}
