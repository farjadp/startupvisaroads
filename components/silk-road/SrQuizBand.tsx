// ============================================================================
// Component: components/silk-road/SrQuizBand.tsx
// The which-path card (content/fa/home.ts, via assessmentCard()) as one band
// with its action: «کدام مسیر برای تیم شما؟». Extracted from the v2 home
// (spec 01 §4). `dark`: on the navy atlas (home). `light`: a navy card on the
// mist ground (inner pages). The whole band is one link.
// `size="rail"` (spec 16 §5f): the compact navy route box of a sidebar,
// h3 + body + one gold action; the action is the only link.
// `dir="ltr"` (the English home): the action's arrow points right.
// ============================================================================
import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';

type Card = { eyebrow: string; title: string; body: string; href: string };

const focus = {
  dark: 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold',
  light: 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy',
};

export default function SrQuizBand({
  card,
  action,
  tone,
  size = 'band',
  dir = 'rtl',
}: {
  card: Card;
  action: string;
  tone: 'dark' | 'light';
  size?: 'band' | 'rail';
  /** Reading direction of the arrow; right to left when omitted. */
  dir?: 'rtl' | 'ltr';
}) {
  const Arrow = dir === 'ltr' ? ArrowRight : ArrowLeft;
  const nudge = dir === 'ltr' ? 'motion-safe:group-hover:translate-x-1' : 'motion-safe:group-hover:-translate-x-1';
  if (size === 'rail')
    return (
      <div className="flex flex-col gap-2.5 rounded-sr-panel bg-sr-navy p-5 text-white">
        <h3 className="text-base font-black leading-normal">{card.title}</h3>
        <p className="text-[13px] leading-[1.7] text-sr-mist">{card.body}</p>
        <Link
          href={card.href}
          className="group mt-1 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-sr-saffron px-5 text-[13px] font-black text-sr-deep transition-colors duration-150 hover:bg-sr-saffron-soft md:min-h-[42px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron"
        >
          {action}
          <Arrow aria-hidden="true" className={`h-4 w-4 transition-transform duration-150 ${nudge}`} />
        </Link>
      </div>
    );
  const surface =
    tone === 'dark'
      ? 'rounded-sr-strip border border-sr-saffron/45 bg-sr-night/[0.65] hover:border-sr-saffron'
      : 'rounded-sr-panel border border-sr-mulberry bg-sr-mulberry text-white shadow-sr-card hover:border-sr-saffron hover:shadow-sr-card-hover';
  return (
    <Reveal>
      <Link
        href={card.href}
        className={`group flex flex-col gap-3 p-6 transition-[border-color,box-shadow] duration-200 md:flex-row md:items-center md:justify-between md:gap-8 ${surface} ${focus[tone]}`}
      >
        <div className="min-w-0">
          <p className={`text-xs font-bold ${tone === 'dark' ? 'text-sr-saffron' : 'text-sr-saffron-soft'}`}>{card.eyebrow}</p>
          {tone === 'dark' ? (
            <h3 className="mt-1 text-xl font-black leading-[1.6]">{card.title}</h3>
          ) : (
            <h2 className="mt-1 text-xl font-black leading-[1.6] text-white">{card.title}</h2>
          )}
          <p className="mt-1 max-w-[70ch] text-sm leading-[1.85] text-white/[0.82]">{card.body}</p>
        </div>
        <span
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-sr-saffron px-[18px] text-[13px] font-black text-sr-mulberry-deep transition-colors duration-200 group-hover:bg-sr-saffron-soft md:self-auto ${
            tone === 'dark' ? 'self-start' : 'w-full justify-center md:w-auto'
          }`}
        >
          {action}
          <Arrow aria-hidden="true" className={`h-4 w-4 transition-transform duration-150 ${nudge}`} />
        </span>
      </Link>
    </Reveal>
  );
}
