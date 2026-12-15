'use client';
// ============================================================================
// Component: components/silk-road/home/SrProofBand.tsx
// «ما که هستیم» under the home hero (15 Dec 2026, Farjad): his positioning and
// his own figures. Each number counts up once when the band scrolls into
// view; the server HTML and reduced motion show the final figure, so crawlers
// and screen readers always read the real number.
// numberLocale="en-US" (the English home) counts in Latin digits with commas.
// ============================================================================
import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';

type Stat = { value: number; prefix: string; suffix: string; label: string };

/** A figure in the page's digits: Persian by default. */
export const formatStat = (n: number, numberLocale = 'fa-IR') => Math.round(n).toLocaleString(numberLocale);

function Count({ stat, start, numberLocale }: { stat: Stat; start: boolean; numberLocale?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!start || reduced || !ref.current) return;
    const el = ref.current;
    const c = animate(0, stat.value, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = formatStat(v, numberLocale)) });
    return () => c.stop();
  }, [start, reduced, stat.value, numberLocale]);
  return (
    <span className="tabular-nums">
      {stat.prefix && <span className="text-[0.55em] font-bold text-sr-saffron-soft">{stat.prefix}</span>}
      <span ref={ref}>{formatStat(stat.value, numberLocale)}</span>
      {stat.suffix && <span className="text-[0.55em] font-bold">{stat.suffix}</span>}
    </span>
  );
}

export default function SrProofBand({
  eyebrow,
  heading,
  lead,
  stats,
  declined,
  numberLocale,
}: {
  eyebrow: string;
  heading: string;
  lead: string;
  stats: Stat[];
  declined: { text: string };
  /** Digits of the figures; Persian when omitted. */
  numberLocale?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduced = useReducedMotion();
  return (
    <section aria-labelledby="sr-proof-heading" className="bg-sr-mulberry-deep px-[5.5%] py-16 text-sr-parchment md:py-20">
      <div ref={ref} className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
        <div className="flex flex-col gap-4">
          <p className="text-[13px] font-extrabold text-sr-saffron">{eyebrow}</p>
          <h2 id="sr-proof-heading" className="text-[clamp(28px,3.2vw,42px)] font-black leading-[1.35]">
            {heading}
          </h2>
          <p className="max-w-[56ch] text-[15px] leading-[1.95] text-white/85">{lead}</p>
          <p className="mt-2 flex items-start gap-3 rounded-sr-panel border border-sr-saffron/30 bg-white/[0.04] p-4 text-[14px] font-bold leading-[1.9] text-white/90">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-sr-saffron" />
            {declined.text}
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-sr-panel bg-white/10 md:grid-cols-3">
          {stats.map((s, i) => (
            <motion.li
              key={s.label}
              className="flex flex-col gap-2 bg-sr-mulberry-deep p-5 md:p-6"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={inView || reduced ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: 0.07 * i, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="text-[clamp(30px,3vw,40px)] font-black leading-none text-sr-saffron">
                <Count stat={s} start={inView} numberLocale={numberLocale} />
              </span>
              <span className="text-[13px] leading-[1.8] text-white/80">{s.label}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
