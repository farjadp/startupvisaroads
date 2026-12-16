'use client';

// ============================================================================
// Component: components/silk-road/home/SrAtlas.tsx
// The destinations atlas, from the Stitch home frame's code
// (design/silk-road/stitch/home/code.html → .sr-accordion / .sr-strip): from
// lg up, fifteen photographic strips 520px tall with 6px between them, inside
// the page column (Farjad's review, 14 Dec 2026: the row ran off the left
// edge). Closed strips share the width (44px at least), the open one is
// 380px; when the row is still wider than the column (1024–1180) it scrolls
// inside it, with fades on the side that has more and two arrow buttons. Closed: the flag at the top and the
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
//
// locale="en" (the English home, lib/silk-road/atlas-en.ts): left to right —
// keys, scroll arrows, edge fades and link arrows mirror; flags are
// decorative (aria-hidden, their labels are Persian); no compare link,
// because /en/destinations does not exist. Persian is the default.
// ============================================================================
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Link } from '@/navigation';
import { compareHref } from '@/lib/silk-road/destinations';
import { destinationsLabels } from '@/content/fa/silk-road-labels';
import Flag from '@/components/fa/Flag';
import { nextIndex } from '@/lib/silk-road/keys';
import type { AtlasEntry } from '@/lib/silk-road/atlas';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-saffron';

/** Fades on the scroller's edges: start = the right in RTL. */
const FADE = {
  none: '',
  start: '[mask-image:linear-gradient(to_left,transparent,black_56px)]',
  end: '[mask-image:linear-gradient(to_right,transparent,black_56px)]',
  both: '[mask-image:linear-gradient(to_right,transparent,black_56px,black_calc(100%-56px),transparent)]',
} as const;

/** Left to right, the start edge is the left one. */
const FADE_LTR = { ...FADE, start: FADE.end, end: FADE.start } as const;

export default function SrAtlas({
  entries,
  label,
  scrollLabels,
  locale = 'fa',
}: {
  entries: AtlasEntry[];
  label: string;
  scrollLabels: { back: string; more: string };
  /** Direction, flags and the compare link; Persian when omitted. */
  locale?: 'fa' | 'en';
}) {
  const en = locale === 'en';
  const fades = en ? FADE_LTR : FADE;
  const BackIcon = en ? ArrowLeft : ArrowRight;
  const MoreIcon = en ? ArrowRight : ArrowLeft;
  const GuideIcon = en ? ArrowUpRight : ArrowUpLeft;
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotion();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  // Which way there is more of the row to see (RTL: scrollLeft runs from 0 to negative).
  const [more, setMore] = useState<{ start: boolean; end: boolean }>({ start: false, end: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    setMore({ start: x > 2, end: max - x > 2 });
  }, []);
  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure]);

  /** One step towards the end (left in RTL) or back towards the start. */
  const nudge = (dir: 1 | -1) => scroller.current?.scrollBy({ left: (en ? dir : -dir) * 320, behavior: reduced ? 'auto' : 'smooth' });
  const fade = more.start && more.end ? fades.both : more.start ? fades.start : more.end ? fades.end : fades.none;

  const onKeyDown = (i: number) => (e: React.KeyboardEvent) => {
    const next = nextIndex(i, e.key, entries.length, en ? 'ltr' : 'rtl');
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
    <div className="relative">
      {/* Arrow buttons, only when the row is wider than the column (lg, 1024–1180 px). */}
      {(more.start || more.end) && (
        <div className="mb-3 hidden justify-end gap-2 lg:flex">
          <button
            type="button"
            onClick={() => nudge(-1)}
            disabled={!more.start}
            aria-label={scrollLabels.back}
            className={`grid size-11 place-items-center rounded-full border border-white/30 text-sr-parchment transition-colors duration-150 hover:border-sr-saffron hover:text-sr-saffron disabled:opacity-35 disabled:hover:border-white/30 disabled:hover:text-sr-parchment ${focusGold} focus-visible:outline-offset-2`}
          >
            <BackIcon aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            disabled={!more.end}
            aria-label={scrollLabels.more}
            className={`grid size-11 place-items-center rounded-full border border-white/30 text-sr-parchment transition-colors duration-150 hover:border-sr-saffron hover:text-sr-saffron disabled:opacity-35 disabled:hover:border-white/30 disabled:hover:text-sr-parchment ${focusGold} focus-visible:outline-offset-2`}
          >
            <MoreIcon aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}
      {/* .sr-atlas-scroll — inside the page column; scrolls only when the row does not fit. */}
      <div ref={scroller} onScroll={measure} className={`w-full [scrollbar-width:none] lg:overflow-x-auto lg:pb-1 ${fade} [&::-webkit-scrollbar]:hidden`}>
      {/* .sr-accordion */}
      <ul aria-label={label} className="flex flex-col gap-2 lg:h-[520px] lg:min-w-full lg:flex-row lg:items-stretch lg:gap-1.5">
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
                isOpen ? 'border-sr-saffron lg:flex-[0_0_380px]' : 'border-white/[0.18] lg:min-w-[44px] lg:flex-[1_1_0]'
              }`}
            >
              {d.image ? (
                <Image
                  src={`/fa/img/${d.image}.webp`}
                  alt={d.imageAlt ?? ''}
                  fill
                  sizes="(min-width: 1024px) 380px, 100vw"
                  className={`-z-10 object-cover transition-[transform,filter] duration-[600ms,350ms] ease-[ease] motion-reduce:transition-none ${
                    isOpen ? '[filter:saturate(1.05)_brightness(0.88)]' : '[filter:saturate(0.75)_brightness(0.72)]'
                  }`}
                />
              ) : (
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-sr-mulberry to-sr-mulberry-deep" />
              )}
              {/* .sr-strip::after — plus, on a phone, a flat dim so the words read over the photo: light on a
                  closed row (the name only), heavier on the open card, whose body text sits mid-photo where the
                  strip scrim is at its lightest (design QA H4, 16 Dec 2026). */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-sr-strip-scrim" />
              <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 lg:hidden ${isOpen ? 'bg-sr-night/60' : 'bg-sr-night/40'}`} />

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
                      'lg:relative lg:z-[2] lg:h-full lg:flex-col lg:items-center lg:justify-between lg:px-1 lg:py-[18px]'
                }`}
              >
                {d.flag &&
                  (en ? (
                    // The flag's own label is Persian; the name beside it says the country.
                    <span aria-hidden="true" className="flex shrink-0">
                      <Flag code={d.flag} className="h-4 w-auto shrink-0" />
                    </span>
                  ) : (
                    <Flag code={d.flag} className="h-4 w-auto shrink-0" />
                  ))}
                {/* No flag (Israel, English only): hold the flag's place so the vertical name sits mid-strip like the others. */}
                {en && !d.flag && !isOpen && <span aria-hidden="true" className="hidden h-4 lg:block" />}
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

              {/* .sr-strip-expanded — fixed 378px wide from lg so the text does not reflow while the strip widens. */}
              <div
                id={panelId}
                hidden={!isOpen}
                className={`px-5 pb-6 pt-1 ${isOpen ? 'lg:absolute lg:inset-y-0 lg:start-0 lg:z-[2] lg:flex lg:w-[378px] lg:flex-col lg:justify-end lg:px-6 lg:pb-[22px] lg:pt-[76px]' : ''}`}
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
                      <GuideIcon
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform duration-150 ${en ? 'motion-safe:group-hover:translate-x-0.5' : 'motion-safe:group-hover:-translate-x-0.5'} motion-safe:group-hover:-translate-y-0.5`}
                      />
                    </Link>
                    {/* Opens /destinations with this destination in the compare panel (spec 01 §8‌ج). */}
                    {!en && (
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
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      </div>
    </div>
  );
}
