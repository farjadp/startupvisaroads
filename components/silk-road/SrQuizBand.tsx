// ============================================================================
// Component: components/silk-road/SrQuizBand.tsx
// The which-path card (content/fa/home.ts, via assessmentCard()) as one band
// with its action: «کدام مسیر برای تیم شما؟». Extracted from the v2 home
// (spec 01 §4). `dark`: on the navy atlas (home). `light`: a navy card on the
// mist ground (inner pages). The whole band is one link.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';

type Card = { eyebrow: string; title: string; body: string; href: string };

const focus = {
  dark: 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold',
  light: 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy',
};

export default function SrQuizBand({ card, action, tone }: { card: Card; action: string; tone: 'dark' | 'light' }) {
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
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
        </span>
      </Link>
    </Reveal>
  );
}
