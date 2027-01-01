// ============================================================================
// Component: components/silk-road/guide/SrGuideClosing.tsx
// The programme page's closing (spec 03 §5.10): on mulberry-deep, the flag
// on its pole with the running count (RouteFinish), the live eyebrow, h2 and
// sentence, the page's closing CTAs (gold first, ghost after), and the two
// direct-contact rows kept from the live page (decision 4): Telegram with
// «باز کردن», WhatsApp with «کپی» and «واتساپ». The shell's CTA band
// follows in the layout; this block is the route's own ending.
// ============================================================================
import React from 'react';
import type { FaCta } from '@/lib/fa/content';
import { TELEGRAM_URL, CONTACT } from '@/content/fa/home';
import { RouteFinish } from '@/components/route/RouteProgress';
import { FaCopy } from '@/components/fa/FaRoute';
import { guideCopy, type GuideLocale } from '@/content/silk-road/guide';
import SrGuideCta from './SrGuideCta';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';
const PRIMARY = `inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-sr-saffron px-[26px] py-2.5 text-[15px] font-black text-sr-mulberry-deep transition-[transform,background-color] duration-200 hover:bg-sr-saffron-soft motion-safe:hover:-translate-y-0.5 ${focusGold}`;
const GHOST = `inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white/[0.48] px-[22px] py-2.5 text-sm font-extrabold text-white transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron ${focusGold}`;
const ROW = 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-sr-panel border border-white/15 bg-white/[0.04] px-4 py-3.5';
const PILL = `inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-xs font-bold text-white transition-colors duration-150 hover:border-sr-saffron hover:text-sr-saffron ${focusGold}`;

export default function SrGuideClosing({ closing, locale = 'fa' }: { closing: FaCta[]; locale?: GuideLocale }) {
  const c = guideCopy(locale).closing;
  const { newWindow } = guideCopy(locale);
  const en = locale !== 'fa'; // ru: the English layout
  return (
    <section aria-labelledby="closing-h" className="bg-sr-mulberry-deep px-5 py-16 text-sr-parchment md:px-8 md:py-[72px] lg:px-[5.5%]">
      <div className="mx-auto grid max-w-sr-programme grid-cols-1 items-start gap-10 lg:grid-cols-2">
        <div>
          <RouteFinish />
          <p className="text-xs font-extrabold text-sr-saffron-soft">{c.eyebrow}</p>
          <h2 id="closing-h" className="mt-2 max-w-[20ch] text-[clamp(28px,3.4vw,42px)] font-black leading-[1.3] text-white [text-wrap:balance]">
            {c.heading}
          </h2>
          <p className="mt-3 max-w-[52ch] leading-[1.95] text-white/[0.78]">
            {c.body}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {closing.map((cta, i) => (
              <SrGuideCta key={cta.href} cta={cta} className={i === 0 ? PRIMARY : GHOST} locale={locale} />
            ))}
          </div>
        </div>
        <address className="grid gap-2.5 not-italic">
          <p className="text-xs font-bold text-white/[0.72]">{c.direct}</p>
          <div className={ROW}>
            <span className="text-[11px] font-bold text-white/[0.68]">{c.telegram}</span>
            <span className="col-start-2 row-span-2 row-start-1 flex gap-1.5">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className={PILL}>
                {c.open}
                <span className="sr-only"> {newWindow}</span>
              </a>
            </span>
            <span className="text-lg text-white" dir="ltr">
              @startupvisamentor
            </span>
          </div>
          <div className={ROW}>
            <span className="text-[11px] font-bold text-white/[0.68]">{c.whatsappRow}</span>
            <span className="col-start-2 row-span-2 row-start-1 flex gap-1.5">
              <FaCopy value={CONTACT.whatsappNumber} variant="silk" {...(en ? { labels: c.copy } : {})} />
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={PILL}>
                {c.whatsapp}
                <span className="sr-only"> {newWindow}</span>
              </a>
            </span>
            <span className="select-all text-lg tabular-nums text-white" dir="ltr">
              {CONTACT.whatsappNumber}
            </span>
          </div>
        </address>
      </div>
    </section>
  );
}
