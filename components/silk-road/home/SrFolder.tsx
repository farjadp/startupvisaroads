'use client';

// ============================================================================
// Component: components/silk-road/home/SrFolder.tsx
// The folder of section two, rebuilt from the Stitch home frame's code
// (design/silk-road/stitch/home/code.html → .sr-desk, .sr-tabs, .sr-sheet):
// four sheets stacked on one spot, each with a data-pos of 0–3. The front
// sheet (0) is flat; the three behind it are turned −2.8°, +2.6° and −1.5°,
// shifted, and shaded parchment-edge → sheet-3 → sheet-4. Gold binder clip,
// a stamp turned −3°, a 46px Persian numeral in the body face, file tabs that stand out above
// the stack (the selected one lifts 4px).
//
// Clicking a tab, or a sheet behind the front one, brings that sheet to the
// front and cycles the others (lib/silk-road/folder.ts → sheetPosition).
// WAI-ARIA tablist with automatic activation; the arrow keys follow the
// reading direction (RTL), Home and End jump to the ends (lib/silk-road/keys).
//
// Folder (owner feedback, 14 Dec): the sheets sit in a folder — a back
// panel behind them, a pocket flap over their foot (the front sheet's text
// clears it), and an SVG binder clip gripping the top edge with its wire
// handles above the tab row. All decorative and aria-hidden.
//
// Content: the four live service items (content/fa/home.ts → service.items),
// title and body. The design's sample outputs list, margin note and chart
// have no approved copy and are left out; the stamp repeats the item title
// (aria-hidden) until Farjad approves stamp wording.
//
// Every sheet is in the server HTML. The sheets behind the front one are
// `inert` and aria-hidden — not focusable, not read — but their text stays
// in the HTML, so all four headings and bodies are crawlable, as on the live
// page.
//
// Motion: transform 450 ms cubic-bezier(.22,1,.36,1), as the design; no
// transform transition under reduced motion.
// ============================================================================
import React, { useRef, useState } from 'react';
import { nextIndex } from '@/lib/silk-road/keys';
import { sheetPosition } from '@/lib/silk-road/folder';
import { toPersianDigits } from '@/lib/fa/format';

type Item = { title: string; body: string };

/** .sr-sheet[data-pos="n"]: stacking, turn and shift, and the sheet's shade. */
const POS: Record<number, string> = {
  0: 'z-[4] [transform:rotate(0deg)_translate(0,0)] bg-sr-parchment cursor-default',
  1: 'z-[3] [transform:rotate(-2.8deg)_translate(-12px,10px)] bg-sr-parchment-edge cursor-pointer',
  2: 'z-[2] [transform:rotate(2.6deg)_translate(14px,18px)] bg-sr-sheet-3 cursor-pointer',
  3: 'z-[1] [transform:rotate(-1.5deg)_translate(-6px,26px)] bg-sr-sheet-4 cursor-pointer',
};

const twoDigits = (i: number) => String(i + 1).padStart(2, '0');

export default function SrFolder({ items, label }: { items: Item[]; label: string }) {
  const [front, setFront] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = items.length;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = nextIndex(front, e.key, n, 'rtl');
    if (next === null) return;
    e.preventDefault();
    setFront(next);
    tabs.current[next]?.focus();
  };

  return (
    // .sr-desk
    <div className="relative pe-6 pt-12">
      {/* .sr-tabs — pt-2 leaves room for the selected tab's 4px lift where the row scrolls (narrow screens).
          me-16 (not pe-16) ends the scroll viewport before the binder clip, so a scrolled row never runs under it. */}
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="relative z-[6] -mb-[2px] me-16 flex items-end gap-1.5 overflow-x-auto ps-3 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => {
          const selected = i === front;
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
              onClick={() => setFront(i)}
              className={`relative min-h-11 shrink-0 whitespace-nowrap rounded-sr-tab border border-b-0 border-sr-mulberry/[0.22] px-[13px] pb-[11px] pt-[9px] text-[13px] font-extrabold leading-[1.85] transition-[transform,background-color,color] duration-[250ms] ease-[ease] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sr-mulberry motion-reduce:transition-none ${
                selected
                  ? '-translate-y-1 bg-sr-parchment text-sr-mulberry shadow-[0_-4px_14px_theme(colors.sr.mulberry/8%)]'
                  : 'bg-sr-parchment-edge text-sr-ink-muted hover:text-sr-mulberry'
              }`}
            >
              <b aria-hidden="true" className="me-[6px] font-sr font-extrabold text-sr-mulberry">
                {toPersianDigits(twoDigits(i))}
              </b>
              {it.title}
            </button>
          );
        })}
      </div>

      {/* .sr-stack — one grid cell holds all four sheets, so the stack is as tall as the tallest. No min-height (QA O1):
          the outputs list and note have no approved copy, so the paper hugs the live title + body; pb clears the 76px pocket by 36px. */}
      <div className="relative grid">
        {/* Folder back panel: the papers sit inside it; its top edge meets the tab row. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-5 -bottom-8 -top-[6px] z-0 rounded-[6px_16px_16px_16px] border border-sr-mulberry/[0.14] bg-gradient-to-b from-sr-line-light to-sr-folder"
        />
        {items.map((it, i) => {
          const pos = sheetPosition(i, front, n);
          const isFront = pos === 0;
          return (
            <article
              key={it.title}
              role="tabpanel"
              id={`sr-folder-panel-${i}`}
              aria-labelledby={`sr-folder-tab-${i}`}
              aria-hidden={isFront ? undefined : true}
              tabIndex={isFront ? 0 : undefined}
              data-pos={pos}
              onClick={isFront ? undefined : () => setFront(i)}
              className={`relative origin-[center_80%] rounded-sr-sheet border border-sr-mulberry/20 shadow-[0_22px_46px_theme(colors.sr.mulberry/14%)] transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] [grid-area:1/1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-mulberry motion-reduce:transition-none ${POS[pos]}`}
            >
              {/* Behind the front sheet every child is hidden (.sr-sheet:not([data-pos="0"]) > *) and inert. */}
              <div inert={!isFront} className={`flex h-full flex-col gap-[18px] px-6 pb-[112px] pt-[30px] sm:px-9 ${isFront ? '' : 'pointer-events-none opacity-0'}`}>
                <div className="flex items-start justify-between gap-4 border-b border-sr-line-light pb-[14px]">
                  <span aria-hidden="true" className="font-sr text-[46px] font-extrabold leading-[0.9] text-sr-mulberry">
                    {toPersianDigits(twoDigits(i))}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block -rotate-3 rounded-[4px] border-2 border-sr-mulberry bg-sr-saffron px-3 py-1 text-[11px] font-black leading-[1.85] text-sr-mulberry"
                  >
                    {it.title}
                  </span>
                </div>
                <div>
                  <h3 className="mb-[6px] text-2xl font-black leading-[1.85] text-sr-mulberry">{it.title}</h3>
                  <p className="text-sm leading-[1.85] text-sr-mulberry-ink [text-wrap:pretty]">{it.body}</p>
                </div>
              </div>
            </article>
          );
        })}

        {/* Front pocket flap: covers the foot of the papers so they sit tucked in the folder. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-5 -bottom-8 z-[5] h-[108px] rounded-[4px_4px_16px_16px] border border-sr-mulberry/[0.14] bg-gradient-to-b from-sr-line-light to-sr-folder shadow-[0_-10px_18px_-8px_theme(colors.sr.mulberry/30%)]"
        >
          <div className="absolute inset-x-4 top-[10px] h-px bg-sr-parchment/70" />
          <div className="absolute inset-x-4 top-[11px] h-px bg-sr-mulberry/10" />
        </div>

        {/* Binder clip (.sr-clip): grips the folder's top edge and the front paper; its wire handles stand above. */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 56 64"
          className="pointer-events-none absolute -top-[30px] end-1 z-[7] h-16 w-14 -rotate-[4deg] drop-shadow-[0_5px_5px_theme(colors.sr.mulberry/35%)]"
        >
          <path d="M15 28 L11.5 8 Q11 3 16 3 L21 3 Q25.5 3 25 8 L23 26" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-sr-mulberry" />
          <path d="M41 28 L44.5 8 Q45 3 40 3 L35 3 Q30.5 3 31 8 L33 26" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-sr-mulberry" />
          <path d="M8 27 L48 27 L54 59 Q54.5 63 50.5 63 L5.5 63 Q1.5 63 2 59 Z" strokeWidth="1.5" className="fill-sr-saffron stroke-sr-gold-dark" />
          <rect x="6.5" y="24" width="43" height="7" rx="3.5" strokeWidth="1" className="fill-sr-gold-dark stroke-sr-mulberry/40" />
          <path d="M9 36 L47 36" strokeWidth="1.5" strokeLinecap="round" className="stroke-sr-parchment/50" />
          <path d="M4 56 L52 56" strokeWidth="1" className="stroke-sr-gold-dark/70" />
        </svg>
      </div>
    </div>
  );
}
