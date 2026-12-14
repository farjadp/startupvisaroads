'use client';

// ============================================================================
// Component: components/silk-road/home/SrAtlas.tsx
// The destinations atlas: fifteen strips (lib/silk-road/atlas.ts). From lg up
// the strips stand side by side and the open one widens; below lg they are a
// vertical list that opens like an accordion (spec §6).
//
// Each strip is a real button with aria-expanded / aria-controls; arrow keys
// move between strips in reading order (lib/silk-road/keys.ts). Every panel,
// heading and guide link is in the server HTML — closed panels carry
// `hidden` — so nothing depends on JavaScript to be crawled.
//
// No passport rank and no «مقایسه با مقصد دیگر» yet (spec §4: no data, no
// Persian comparison page). City photographs come from
// content/fa/silk-road.ts → atlasDestinations[].image (the guides' licensed
// photos); a strip without one stays a navy gradient with the country name.
//
// Closed strips (lg) carry the flag at the top and the name at the foot;
// the open strip has a gold frame.
//
// Motion: the strips re-flow with a layout (FLIP, transform-based) animation
// of 350 ms and the opened panel fades in; reduced motion swaps instantly.
// ============================================================================
import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpLeft } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import { nextIndex } from '@/lib/silk-road/keys';
import type { AtlasEntry } from '@/lib/silk-road/atlas';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function SrAtlas({ entries, label, guidePrefix }: { entries: AtlasEntry[]; label: string; guidePrefix: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const t = reduced ? { duration: 0 } : { duration: 0.35, ease: EASE };

  const onKeyDown = (i: number) => (e: React.KeyboardEvent) => {
    const next = nextIndex(i, e.key, entries.length, 'rtl');
    if (next === null) return;
    e.preventDefault();
    buttons.current[next]?.focus();
  };

  return (
    <ul aria-label={label} className="flex flex-col gap-2 lg:h-[34rem] lg:flex-row">
      {entries.map((d, i) => {
        const isOpen = open === i;
        const panelId = `sr-atlas-panel-${d.key}`;
        return (
          <motion.li
            key={d.key}
            layout
            transition={t}
            className={`relative isolate min-w-0 overflow-hidden rounded-sr-strip bg-gradient-to-b from-sr-navy to-sr-deep text-white ${
              isOpen ? 'lg:flex-[9]' : 'lg:flex-1'
            }`}
          >
            {d.image ? (
              <Image src={`/fa/img/${d.image}.webp`} alt={d.imageAlt ?? ''} fill sizes="(min-width: 1024px) 50vw, 100vw" className="-z-10 object-cover opacity-60" />
            ) : null}
            {/* Scrim: light on a closed strip, heavy under an open panel's text so it reads over any photo. */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 -z-10 bg-gradient-to-t from-sr-deep ${isOpen && d.image ? 'via-sr-deep/85 to-sr-deep/25' : 'via-sr-deep/40 to-transparent'}`}
            />

            {/* Gold frame on the open strip (an overlay, so it sits above the photo and does not shift layout). */}
            {isOpen && <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-sr-strip border-2 border-sr-gold" />}

            <motion.button
              layout="position"
              transition={t}
              ref={(el: HTMLButtonElement | null) => {
                buttons.current[i] = el;
              }}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : i)}
              onKeyDown={onKeyDown(i)}
              className={`flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-150 hover:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sr-gold ${
                isOpen ? 'lg:min-h-0' : 'lg:h-full lg:flex-col lg:justify-between lg:px-0 lg:pb-6 lg:pt-6'
              }`}
            >
              {d.flag && <Flag code={d.flag} className="h-4 w-auto shrink-0" />}
              <span className={`font-estedad text-lg font-bold ${isOpen ? '' : 'lg:[writing-mode:vertical-rl]'}`}>{d.name}</span>
              {d.status && !isOpen && (
                <span className="ms-auto rounded-full border border-sr-gold/60 px-2 text-xs leading-5 text-sr-gold lg:hidden">{d.status}</span>
              )}
            </motion.button>

            <motion.div
              id={panelId}
              hidden={!isOpen}
              initial={false}
              animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={reduced ? { duration: 0 } : { duration: 0.35, delay: 0.12, ease: EASE }}
              className="px-5 pb-6 pt-2 lg:absolute lg:inset-x-0 lg:bottom-0 lg:min-w-[22rem] lg:px-8 lg:pb-8"
            >
              {/* The country name, large and faint: the placeholder for a city photo. */}
              {!d.image && (
                <span aria-hidden="true" className="pointer-events-none mb-4 hidden select-none font-estedad text-7xl font-black leading-none text-white/[0.07] lg:block">
                  {d.name}
                </span>
              )}
              <p className="text-xs font-bold text-sr-gold" dir="auto">
                {d.eyebrow}
              </p>
              <h3 className="mt-2 font-estedad text-2xl font-black leading-[1.5]">{d.title}</h3>
              {d.status && (
                <p className="mt-2">
                  <span className="inline-block rounded-full border border-sr-gold/60 px-2.5 text-xs leading-6 text-sr-gold">{d.status}</span>
                </p>
              )}
              <p className="mt-3 max-w-[56ch] text-sm leading-[1.95] text-white/80">{d.body}</p>
              <Link
                href={d.href}
                className="group mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-gold px-5 text-sm font-bold text-sr-navy transition-colors duration-150 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {guidePrefix} {d.name}
                <ArrowUpLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </motion.li>
        );
      })}
    </ul>
  );
}
