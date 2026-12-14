'use client';
// ============================================================================
// Component: components/silk-road/guide/SrSectionNav.tsx
// The specialist guide's sticky section bar (spec 04 §5.3), which is also the
// route rail: the flag on its pole rises with the stops read (RouteProvider),
// each section is a chip, the chip of the section in view is filled mulberry
// with aria-current, and the bar keeps it visible. Telegram and WhatsApp
// (the live SectionNav's two contact links) sit at its end.
//
// Without JS the chips are plain anchors. Reduced motion: the jump is instant
// (scroll-behavior follows the user setting through the browser default).
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { FlagPole, formatDigits, useRoute } from '@/components/route/RouteProgress';
import { FaCopy } from '@/components/fa/FaRoute';
import { TELEGRAM_URL, CONTACT } from '@/content/fa/home';
import { specialistLabels as L, programmeLabels } from '@/content/fa/silk-road-labels';

const CHIP = 'flex min-h-11 shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sr-mulberry motion-reduce:transition-none';

export default function SrSectionNav() {
  const { stops, done, flag, labels } = useRoute();
  const [active, setActive] = useState<string | null>(null);
  const bar = useRef<HTMLOListElement>(null);

  // The section whose top has passed 40% of the viewport is the one being read.
  useEffect(() => {
    const els = stops.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    if (els.length === 0) return;
    const pick = () => {
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    const io = new IntersectionObserver(pick, { rootMargin: '0px 0px -60% 0px', threshold: [0, 1] });
    els.forEach((el) => io.observe(el));
    pick();
    return () => io.disconnect();
  }, [stops]);

  // Keep the active chip in view inside the bar, without moving the page.
  useEffect(() => {
    if (!active || !bar.current) return;
    const chip = bar.current.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (!chip) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const b = bar.current.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    if (c.left < b.left || c.right > b.right) {
      bar.current.scrollBy({ left: c.left < b.left ? c.left - b.left - 16 : c.right - b.right + 16, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [active]);

  return (
    <nav aria-label={L.sectionNav} className="sticky top-20 z-40 border-b border-sr-line-light bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-sr-programme items-center gap-3 px-5 py-2 md:px-8 lg:px-[5.5%]">
        <div className="flex shrink-0 items-end gap-1.5" title={labels.railTitle}>
          <FlagPole progress={done.size / stops.length} code={flag} uid="srnav" width={24} />
          <span className="text-xs font-bold tabular-nums text-sr-mulberry">{formatDigits(`${done.size} از ${stops.length}`, labels.digits)}</span>
        </div>
        <div className="relative min-w-0 flex-1">
          <ol ref={bar} className="flex snap-x gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {stops.map((s) => {
              const on = active === s.id;
              const read = done.has(s.id);
              return (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#${s.id}`}
                    data-chip={s.id}
                    aria-current={on ? 'true' : undefined}
                    className={`${CHIP} ${
                      on ? 'border-sr-mulberry bg-sr-mulberry text-white' : read ? 'border-sr-mulberry/60 bg-sr-saffron/[0.16] text-sr-mulberry' : 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-saffron'
                    }`}
                  >
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full border-[1.5px] ${on ? 'border-sr-saffron bg-sr-saffron' : read ? 'border-sr-mulberry bg-sr-mulberry' : 'border-sr-ink-muted'}`} />
                    {s.label}
                  </a>
                </li>
              );
            })}
          </ol>
          {/* The fading edge says the bar scrolls (phones). */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 w-8 bg-gradient-to-l from-white to-transparent lg:hidden" />
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full bg-sr-mulberry px-4 text-xs font-bold text-white transition-colors duration-150 hover:bg-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
          >
            {L.askTelegram}
            <span className="sr-only"> {programmeLabels.newWindow}</span>
          </a>
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-sr-line-light px-3 text-xs font-bold text-sr-mulberry transition-colors duration-150 hover:border-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
          >
            {L.whatsapp}
            <span className="sr-only"> {programmeLabels.newWindow}</span>
          </a>
          <FaCopy value={CONTACT.whatsappNumber} variant="silk-light" />
        </div>
      </div>
    </nav>
  );
}
