'use client';

// ============================================================================
// components/pricing/PaymentTimeline.tsx
// "How payment works": the steps on a line that draws itself when it scrolls
// into view, each node landing in turn. Horizontal from md up, vertical on a
// phone. Reduced motion: the finished line, no movement.
// ============================================================================
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { TitledItem } from '@/lib/pricing/types';
import { Txt } from './Tracked';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function PaymentTimeline({ steps, numbers, locale, skin = 'paper' }: { steps: TitledItem[]; numbers: string[]; locale: string; skin?: 'paper' | 'silk' }) {
  const isRtl = locale === 'fa';
  const silk = skin === 'silk';
  const display = silk ? 'font-sr font-black' : isRtl ? 'font-estedad font-black' : 'font-serif';
  // Website v2 (SrPaymentLine, spec 06 §4): saffron line, navy circles; same steps and motion.
  const lineCls = silk ? 'bg-sr-saffron' : 'bg-[#1a1a1a]';
  const view = { once: true, margin: '-15% 0px' } as const;
  // Markup (`initial`) is identical either way; only the timing changes (see useHydratedReducedMotion).
  const reduced = useReducedMotion();
  const instant = { duration: 0 };

  return (
    <div className="relative">
      {/* the line: vertical on phones, horizontal from md */}
      <motion.span
        data-sr-reveal="1"
        aria-hidden
        className={`absolute top-0 h-full w-[3px] ${lineCls} ltr:left-[22px] rtl:right-[22px] md:hidden`}
        style={{ originY: 0 }}
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={view}
        transition={reduced ? instant : { duration: 1.2, ease: EASE }}
      />
      <motion.span
        data-sr-reveal="1"
        aria-hidden
        className={`absolute top-[22px] hidden h-[3px] ${lineCls} md:block`}
        // from the first node's centre to the last one's (columns are 1fr with a 24px gap)
        style={{ originX: isRtl ? 1 : 0, insetInlineStart: 22, insetInlineEnd: `calc(${100 / Math.max(steps.length, 1)}% - ${(24 * (steps.length - 1)) / Math.max(steps.length, 1)}px - 22px)` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={view}
        transition={reduced ? instant : { duration: 1.2, ease: EASE }}
      />
      <ol className="relative grid gap-10 md:auto-cols-fr md:grid-flow-col md:gap-6">
        {steps.map((s, i) => (
          <motion.li
            data-sr-reveal="1"
            key={i}
            className="relative flex gap-5 md:flex-col md:gap-4"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={view}
            transition={reduced ? instant : { duration: 0.5, delay: 0.35 + i * 0.3, ease: EASE }}
          >
            <span
              className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center border-2 text-xl ${display} ${
                silk
                  ? `rounded-full border-sr-mulberry ${i === steps.length - 1 ? 'bg-sr-saffron text-sr-mulberry-deep' : 'bg-sr-mulberry text-sr-saffron'}`
                  : `border-[#1a1a1a] ${i === steps.length - 1 ? 'bg-[#1a1a1a] text-[#CCFF00]' : 'bg-[#CCFF00] text-[#1a1a1a]'}`
              }`}
            >
              {numbers[i]}
            </span>
            <div className="pt-1 md:pt-0">
              <h3 className={`leading-snug ${silk ? 'text-lg text-sr-mulberry' : 'text-xl md:text-2xl'} ${display}`}>
                <Txt s={s.title} />
              </h3>
              <p className={`mt-2 max-w-sm leading-relaxed ${silk ? 'text-[14.5px] text-sr-mulberry-ink' : 'text-[#1a1a1a]/75'}`}>
                <Txt s={s.body} />
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
