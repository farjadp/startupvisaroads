'use client';

// ============================================================================
// Component: components/silk-road/home/SrFolder.tsx
// The four-tab folder: «ما دقیقاً چه کار می‌کنیم؟» with the four live service
// items as tabs (content/fa/home.ts → service). WAI-ARIA tablist with
// automatic activation; arrow keys follow the reading direction (RTL), Home
// and End jump to the ends (lib/silk-road/keys.ts).
//
// Every panel is in the server HTML — inactive ones carry `hidden` — so all
// four headings and bodies stay crawlable, as on the live page.
//
// Motion: the front sheet's content fades and slides a few pixels, the two
// sheets behind it turn slightly with each tab (transform and opacity only,
// 250 ms). Reduced motion swaps instantly.
// ============================================================================
import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { nextIndex } from '@/lib/silk-road/keys';
import { toPersianDigits } from '@/lib/fa/format';

type Item = { title: string; body: string };

const EASE = [0.16, 1, 0.3, 1] as const;

export default function SrFolder({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const t = reduced ? { duration: 0 } : { duration: 0.25, ease: EASE };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = nextIndex(active, e.key, items.length, 'rtl');
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="-mb-px flex gap-1 overflow-x-auto pb-px [scrollbar-width:none]"
      >
        {items.map((it, i) => {
          const selected = i === active;
          return (
            <button
              key={it.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`sr-folder-tab-${i}`}
              aria-selected={selected}
              aria-controls={`sr-folder-panel-${i}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`relative min-h-12 shrink-0 rounded-t-sr-card px-5 py-3 text-sm font-bold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sr-navy sm:text-base ${
                selected ? 'bg-white text-sr-navy' : 'bg-sr-navy/[0.06] text-sr-navy/75 hover:bg-white/70 hover:text-sr-navy'
              }`}
            >
              {it.title}
            </button>
          );
        })}
      </div>

      <div className="relative">
        {/* The sheets behind the front one. Decorative. */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-sr-card rounded-ss-none bg-white/60 shadow-sm"
          animate={{ rotate: active % 2 === 0 ? -1.2 : 1, y: 10 }}
          transition={t}
        />
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-sr-card rounded-ss-none bg-white/80 shadow-sm"
          animate={{ rotate: active % 2 === 0 ? 0.8 : -0.7, y: 5 }}
          transition={t}
        />
        <div className="relative min-h-[15rem] rounded-sr-card rounded-ss-none bg-white p-7 shadow-md sm:p-10">
          {items.map((it, i) => {
            const selected = i === active;
            return (
              <motion.div
                key={it.title}
                role="tabpanel"
                id={`sr-folder-panel-${i}`}
                aria-labelledby={`sr-folder-tab-${i}`}
                tabIndex={0}
                hidden={!selected}
                initial={false}
                animate={selected ? { opacity: 1, x: 0 } : { opacity: 0, x: 10 }}
                transition={t}
                className="rounded-sr-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy"
              >
                <p aria-hidden="true" className="font-estedad text-sm font-bold text-sr-gold-dark">
                  {toPersianDigits(String(i + 1).padStart(2, '0'))}
                </p>
                <h3 className="mt-2 font-estedad text-2xl font-black leading-[1.5] text-sr-navy sm:text-3xl">{it.title}</h3>
                <p className="mt-4 max-w-[60ch] text-base leading-[1.95] text-sr-navy/80 sm:text-lg">{it.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
