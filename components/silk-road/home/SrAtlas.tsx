'use client';

// ============================================================================
// Component: components/silk-road/home/SrAtlas.tsx
// The destinations atlas, from the Stitch home frame's code
// (design/silk-road/stitch/home/code.html → .sr-accordion / .sr-strip): from
// lg up, fifteen photographic strips 520px tall with 8px between them,
// 76px wide closed and 430px open, in a row that scrolls sideways when it is
// wider than the screen (as the design). Closed: the flag at the top and the
// name written vertically. Open: a saffron border, the flag-and-name badge
// at the top, and at the foot the place line, the name in 38px, the service
// line, and the guide button. The open strip's width eases over 450 ms
// (cubic-bezier(.22,1,.36,1)) and its photo brightens.
// Below lg the strips are a vertical list that opens like an accordion
// (spec §6; the design has no phone frame).
//
// Each strip's control is a real button with aria-expanded / aria-controls;
// closed it fills the strip, open it becomes the badge, so focus stays on it.
// Arrow keys move between strips in reading order (lib/silk-road/keys.ts).
// Every panel, heading and guide link is in the server HTML — closed panels
// carry `hidden` — so nothing depends on JavaScript to be crawled.
//
// Content (lib/silk-road/atlas.ts): place line = the card or guide eyebrow,
// 38px heading = the card title or the country name (the h3 the live page
// has), service line = the status tag from lib/nav.ts, then the live body.
// No passport rank. «مقایسه با مقصد دیگر» opens /destinations with the
// destination preselected (spec 01 §8‌ج, added with template 01).
// Photos: content/fa/silk-road.ts → atlasDestinations[].image (13 licensed
// guide photos); a strip without one keeps a mulberry gradient.
// ============================================================================
import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpLeft } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Link } from '@/navigation';
import { compareHref } from '@/lib/silk-road/destinations';
import { destinationsLabels } from '@/content/fa/silk-road-labels';
import Flag from '@/components/fa/Flag';
import { nextIndex } from '@/lib/silk-road/keys';
import type { AtlasEntry } from '@/lib/silk-road/atlas';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-saffron';

export default function SrAtlas({ entries, label }: { entries: AtlasEntry[]; label: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  const onKeyDown = (i: number) => (e: React.KeyboardEvent) => {
    const next = nextIndex(i, e.key, entries.length, 'rtl');
    if (next === null) return;
    e.preventDefault();
    buttons.current[next]?.focus();
  };

  const toggle = (i: number) => {
    const opening = open !== i;
    setOpen(opening ? i : null);
    // As the design: bring the opened strip into view inside the sideways scroller.
    if (opening) items.current[i]?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    // .sr-atlas-scroll
    <div className="w-full px-[5.5%] pb-[18px] [scrollbar-color:theme(colors.sr.saffron)_theme(colors.sr.mulberry)] lg:overflow-x-auto">
      {/* .sr-accordion */}
      <ul aria-label={label} className="flex flex-col gap-2 lg:h-[520px] lg:w-max lg:min-w-full lg:flex-row lg:items-stretch">
        {entries.map((d, i) => {
          const isOpen = open === i;
          const panelId = `sr-atlas-panel-${d.key}`;
          return (
            <li
              key={d.key}
              ref={(el) => {
                items.current[i] = el;
              }}
              className={`relative isolate overflow-hidden rounded-sr-strip border bg-sr-mulberry text-sr-parchment transition-[flex-basis,border-color] duration-[450ms,250ms] ease-[cubic-bezier(0.22,1,0.36,1),ease] motion-reduce:transition-none lg:h-full ${
                isOpen ? 'border-sr-saffron lg:flex-[0_0_430px]' : 'border-white/[0.18] lg:flex-[0_0_76px]'
              }`}
            >
              {d.image ? (
                <Image
                  src={`/fa/img/${d.image}.webp`}
                  alt={d.imageAlt ?? ''}
                  fill
                  sizes="(min-width: 1024px) 430px, 100vw"
                  className={`-z-10 object-cover transition-[transform,filter] duration-[600ms,350ms] ease-[ease] motion-reduce:transition-none ${
                    isOpen ? '[filter:saturate(1.05)_brightness(0.88)]' : '[filter:saturate(0.75)_brightness(0.72)]'
                  }`}
                />
              ) : (
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-sr-mulberry to-sr-mulberry-deep" />
              )}
              {/* .sr-strip::after — plus, on a closed phone row, a flat dim so the name reads over the photo. */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-sr-strip-scrim" />
              {!isOpen && <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-sr-night/40 lg:hidden" />}

              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
                onKeyDown={onKeyDown(i)}
                className={`flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-200 hover:text-sr-saffron-soft focus-visible:-outline-offset-4 ${focusGold} ${
                  isOpen
                    ? // .sr-strip-badge
                      'lg:absolute lg:start-6 lg:top-[22px] lg:z-[3] lg:min-h-11 lg:w-auto lg:gap-2 lg:rounded-full lg:border lg:border-sr-saffron/45 lg:bg-sr-night/[0.85] lg:px-[14px] lg:py-[6px] lg:focus-visible:outline-offset-2'
                    : // .sr-strip-collapsed
                      'lg:relative lg:z-[2] lg:h-full lg:flex-col lg:items-center lg:justify-between lg:px-2 lg:py-[18px]'
                }`}
              >
                {d.flag && <Flag code={d.flag} className="h-4 w-auto shrink-0" />}
                <span
                  className={
                    isOpen
                      ? 'text-lg font-extrabold leading-[1.6] lg:text-xs lg:font-bold'
                      : 'text-lg font-extrabold leading-[1.6] lg:rotate-180 lg:whitespace-nowrap lg:text-base lg:[writing-mode:vertical-rl]'
                  }
                >
                  {d.name}
                </span>
                {d.status && !isOpen && (
                  <span className="ms-auto rounded-full border border-sr-saffron/60 px-2 text-xs leading-5 text-sr-saffron lg:hidden">{d.status}</span>
                )}
                {/* Balances the flag so the vertical name sits in the middle, where the design has its rank. */}
                {!isOpen && <span aria-hidden="true" className="hidden h-4 lg:block" />}
              </button>

              {/* .sr-strip-expanded — fixed 428px wide from lg so the text does not reflow while the strip widens. */}
              <div
                id={panelId}
                hidden={!isOpen}
                className={`px-5 pb-6 pt-1 ${isOpen ? 'lg:absolute lg:inset-y-0 lg:start-0 lg:z-[2] lg:flex lg:w-[428px] lg:flex-col lg:justify-end lg:px-6 lg:pb-[22px] lg:pt-[76px]' : ''}`}
              >
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-bold leading-[1.85] text-sr-saffron-soft" dir="auto">
                    {d.eyebrow}
                  </p>
                  <h3 className="text-[28px] font-black leading-[1.15] text-sr-parchment lg:text-[38px]">{d.title}</h3>
                  {d.status && <p className="text-sm font-bold leading-[1.85] text-sr-saffron">{d.status}</p>}
                  <p className="max-w-[56ch] text-[13px] leading-[1.85] text-white/[0.82]">{d.body}</p>
                  <div className="mt-2 flex flex-wrap gap-[10px]">
                    <Link
                      href={d.href}
                      className={`group inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-[18px] py-2 text-[13px] font-black text-sr-mulberry-deep transition-colors duration-200 hover:bg-sr-saffron-soft focus-visible:outline-offset-2 ${focusGold}`}
                    >
                      {d.linkText}
                      <ArrowUpLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                    </Link>
                    {/* Opens /destinations with this destination in the compare panel (spec 01 §8‌ج). */}
                    <Link
                      href={compareHref(d.key)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-white/[0.48] px-[18px] py-2 text-[13px] font-black text-white transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron ${focusGold}`}
                    >
                      <span aria-hidden="true" className="font-sr-num leading-none">
                        ⇄
                      </span>
                      {destinationsLabels.compareStart}
                      <span className="sr-only"> — {d.name}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
