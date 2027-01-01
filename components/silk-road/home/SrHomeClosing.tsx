'use client';

// ============================================================================
// Component: components/silk-road/home/SrHomeClosing.tsx
// The home page's closing band (Farjad's review, 14 Dec 2026), shown by
// SrCtaBand in place of the shell's gold band on / only. Second pass: a solid
// deep-navy ground with one soft gold light at the top corner (a blurred
// token-coloured disc, no image). Contrast on the navy, worst case under the
// light: heading white 12.5:1, body white/85 9.5:1, kicker saffron 5.2:1, the
// saffron button's navy text 7.1:1 — all AA. It gives the live «پذیرش تیم
// جدید / گفت‌وگو کنیم» a concrete offer: book the free session
// (/book-meeting) or ask in Telegram.
//
// Motion: a dashed road with three stops runs behind the text and draws in
// once when the band scrolls into view; under reduced motion it appears drawn,
// with no transition. It is
// decorative (aria-hidden). Copy: content/fa/silk-road-home.ts → homeClosing.
// locale="en": content/silk-road/home-en.ts → closingEn (the second button is
// WhatsApp, not Telegram), arrows that point right. Persian is the default.
// ============================================================================
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, CalendarCheck, MessageCircle, Send } from 'lucide-react';
import { homeClosing } from '@/content/fa/silk-road-home';
import { closingEn } from '@/content/silk-road/home-en';
import { closingEn as closingRu } from '@/content/silk-road/home-en.ru';
import { trackNav } from '@/lib/analytics';
import SrTrackedLink from '../SrTrackedLink';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-saffron';
const ROAD = 'M 1180 120 C 980 40, 820 150, 600 90 S 220 30, 0 100';
const STOPS = [
  { cx: 1010, cy: 70 },
  { cx: 600, cy: 90 },
  { cx: 190, cy: 62 },
];

export default function SrHomeClosing({ locale = 'fa' }: { locale?: 'fa' | 'en' | 'ru' }) {
  const reduced = useReducedMotion() === true;
  // ru: the English layout with Russian words (content/silk-road/home-en.ru.ts).
  const en = locale !== 'fa';
  const c = locale === 'ru' ? closingRu : en ? closingEn : homeClosing;
  const Arrow = en ? ArrowRight : ArrowLeft;
  const SecondaryIcon = en ? MessageCircle : Send;
  const t = (d = 0) => (reduced ? { duration: 0 } : { duration: 1.8, delay: d, ease: [0.22, 1, 0.36, 1] as const });

  return (
    <section aria-labelledby="sr-home-closing-title" className="relative isolate overflow-hidden border-t border-sr-saffron/30 bg-sr-mulberry-deep px-[5.5%] pb-28 pt-20 font-sr text-sr-parchment">
      {/* One soft gold light at the top start corner. */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 start-[-10%] -z-20 h-[420px] w-[70%] rounded-full bg-sr-saffron/[0.16] blur-[120px]" />
      {/* The road, along the foot of the band, under the text and the buttons. */}
      <svg aria-hidden="true" viewBox="0 0 1180 160" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 w-full text-sr-saffron/40">
        <motion.path
          d={ROAD}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeDasharray="6 8"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={t()}
        />
        {STOPS.map((s, i) => (
          <motion.circle
            key={s.cx}
            cx={s.cx}
            cy={s.cy}
            r={5}
            fill="currentColor"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={t(0.4 + i * 0.4)}
          />
        ))}
      </svg>

      {/* English labels are longer: side by side only from lg, or at 768 the text column
          shrinks to one word a line beside the two buttons (QA 15 Dec). Persian unchanged. */}
      <div
        className={
          en
            ? 'mx-auto flex max-w-[1180px] flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between'
            : 'mx-auto flex max-w-[1180px] flex-col items-start gap-8 md:flex-row md:items-end md:justify-between'
        }
      >
        <div className="max-w-[46rem]">
          <p className="mb-3 text-sm font-extrabold text-sr-saffron">{c.kicker}</p>
          <h2 id="sr-home-closing-title" className="text-[clamp(32px,4.2vw,54px)] font-black leading-[1.25] [text-wrap:balance]">
            {c.title}
          </h2>
          <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.9] text-white/85">{c.body}</p>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
          <SrTrackedLink
            href={c.primary.href}
            area="cta"
            label={c.primary.label}
            {...(locale === 'en' ? { locale: 'en' as const } : {})}
            className={`group inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-sr-saffron px-7 py-3 text-[15px] font-black text-sr-mulberry-deep transition-colors duration-200 hover:bg-sr-saffron-soft ${focusRing}`}
          >
            <CalendarCheck aria-hidden="true" className="h-5 w-5" />
            {c.primary.label}
            <Arrow
              aria-hidden="true"
              className={`h-4 w-4 transition-transform duration-150 ${en ? 'motion-safe:group-hover:translate-x-1' : 'motion-safe:group-hover:-translate-x-1'}`}
            />
          </SrTrackedLink>
          <a
            href={c.secondary.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackNav({ locale, area: 'cta', label: c.secondary.label, href: c.secondary.href })}
            className={`inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full border-2 border-white/40 px-6 py-3 text-[15px] font-extrabold text-sr-parchment transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron ${focusRing}`}
          >
            <SecondaryIcon aria-hidden="true" className="h-5 w-5" />
            {c.secondary.label}
          </a>
        </div>
      </div>
    </section>
  );
}
