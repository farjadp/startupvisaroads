'use client';

// ============================================================================
// Component: components/silk-road/home/SrJourney.tsx
// «ما دقیقاً چه کار می‌کنیم؟» as the reader's journey (Farjad's pick, 14 Dec
// 2026): five ordered stops on one gold road, each with its timing, what the
// reader brings and what they leave with, and one action at the end.
//
// Motion (Silk Road language, spec §6 «گام‌ها»): when the list scrolls into
// view the road draws from the start side (right in RTL) — horizontally from
// lg, downwards below it — and the stops rise in one after another
// (Reveal). Reduced motion or no scripting: the final state at once (the
// road element carries sr-reveal, whose rule in app/globals.css forces
// transform: none).
//
// Every stop, label and link is in the server HTML. Copy:
// content/fa/silk-road-home.ts → journey.
// ============================================================================
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import { toPersianDigits } from '@/lib/fa/format';
import type { JourneyStep } from '@/content/fa/silk-road-home';
import type { FaCta } from '@/lib/fa/content';

const EASE = [0.22, 1, 0.36, 1] as const;
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';

type Props = {
  steps: JourneyStep[];
  labels: { bring: string; get: string; list: string };
  cta: FaCta;
};

export default function SrJourney({ steps, labels, cta }: Props) {
  const reduced = useReducedMotion() === true;
  const draw = (axis: 'x' | 'y') => ({
    initial: axis === 'x' ? { scaleX: 0 } : { scaleY: 0 },
    whileInView: axis === 'x' ? { scaleX: 1 } : { scaleY: 1 },
    viewport: { once: true, margin: '-15% 0px' },
    transition: reduced ? { duration: 0 } : { duration: 1.4, ease: EASE },
  });

  return (
    <div>
      <ol aria-label={labels.list} className="relative grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-6">
        {/* The road: a faint dashed track, and the gold line that draws over it. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-7 hidden border-t-2 border-dashed border-sr-mulberry/20 lg:block" />
        <motion.span aria-hidden="true" {...draw('x')} className="sr-reveal pointer-events-none absolute inset-x-[10%] top-7 hidden h-[2px] origin-right bg-sr-saffron lg:block" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-6 start-[27px] top-6 border-s-2 border-dashed border-sr-mulberry/20 lg:hidden" />
        <motion.span aria-hidden="true" {...draw('y')} className="sr-reveal pointer-events-none absolute bottom-6 start-[27px] top-6 w-[2px] origin-top bg-sr-saffron lg:hidden" />

        {steps.map((s, i) => (
          <Reveal key={s.title} as="li" delay={0.15 + i * 0.14} className="relative flex gap-5 lg:flex-col lg:items-center lg:gap-4 lg:text-center">
            {/* The stop: a numbered node on the road. */}
            <span aria-hidden="true" className="relative z-[1] grid size-14 shrink-0 place-items-center rounded-full border-2 border-sr-saffron bg-sr-mulberry font-sr text-xl font-black text-sr-saffron shadow-[0_0_0_6px_theme(colors.sr.blush)]">
              {toPersianDigits(String(i + 1))}
            </span>
            <div className="flex min-w-0 flex-col gap-2 lg:items-center">
              <p className="inline-flex w-fit rounded-full bg-white px-3 py-0.5 text-xs font-extrabold text-sr-gold-ink">{s.when}</p>
              <h3 className="text-[19px] font-black leading-[1.55] text-sr-mulberry">{s.title}</h3>
              <dl className="flex flex-col gap-2 text-[13.5px] leading-[1.85]">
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
                  className={`group mt-1 inline-flex min-h-11 w-fit items-center gap-2 border-b border-sr-mulberry text-sm font-bold text-sr-mulberry transition-colors duration-200 hover:border-sr-saffron ${focusNavy}`}
                >
                  {s.link.label}
                  <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
                </Link>
              )}
            </div>
          </Reveal>
        ))}
      </ol>

      {/* One action at the end of the road. */}
      <Reveal delay={0.15 + steps.length * 0.14} className="mt-12 flex justify-center lg:justify-end">
        <Link
          href={cta.href}
          className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sr-mulberry px-7 font-black text-sr-parchment transition-colors duration-200 hover:bg-sr-mulberry-deep ${focusNavy}`}
        >
          {cta.label}
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
        </Link>
      </Reveal>
    </div>
  );
}
