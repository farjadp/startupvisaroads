'use client';

// ============================================================================
// Component: components/silk-road/guide/SrManuscript.tsx
// «خروجی کار با ویزارودز» — the clipped manuscript beside the self-check
// (spec 03 §5.6, §12.4; Stitch .fi-manuscript and its tab script). A white
// sheet with a 4px saffron top edge, held by the binder clip (SrClip), with
// one tab per piece of the service. The tabs and their text are the live
// home service list (content/fa/home.ts → home.service.items); the closing
// link is home.service.cta. Nothing here is new copy except the title.
//
// WAI-ARIA tabs, automatic activation: ArrowLeft = next, ArrowRight = back
// (RTL), Home/End; roving tabindex; every panel is in the server HTML and
// the inactive ones carry `hidden`. Panels fade in (250 ms; none under
// reduced motion). Tabs are 44px tall and wrap, never scroll under the clip.
// ============================================================================
import React, { useId, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { nextIndex } from '@/lib/silk-road/keys';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { programmeLabels } from '@/content/fa/silk-road-labels';
import SrClip from '../SrClip';
import SrTrackedLink from '../SrTrackedLink';

type Item = { title: string; body: string };

export default function SrManuscript({ items, cta }: { items: Item[]; cta: { label: string; href: string } }) {
  const base = useId().replace(/:/g, '');
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const titleId = `${base}-t`;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = nextIndex(i, e.key, items.length);
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    // .fi-manuscript; pt leaves room for the clip's handles.
    <div className="relative mt-8 lg:mt-0">
      <SrClip className="absolute -top-[30px] end-6 z-[2] h-16 w-14 -rotate-[4deg]" />
      <div className="relative flex flex-col gap-5 overflow-hidden rounded-sr-panel border border-sr-line-light border-t-4 border-t-sr-saffron bg-white px-5 pb-6 pt-7 shadow-sr-paper sm:px-[30px]">
        <div className="pe-16">
          <h3 id={titleId} className="text-xl font-black leading-[1.6] text-sr-mulberry sm:text-[22px]">
            {programmeLabels.manuscriptTitle}
          </h3>
          {programmeLabels.manuscriptBadge.show && (
            <p className="mt-1 text-xs font-bold text-sr-ink-muted">{programmeLabels.manuscriptBadge.text}</p>
          )}
        </div>

        {/* .fi-tabs */}
        <div role="tablist" aria-labelledby={titleId} className="flex flex-wrap gap-2">
          {items.map((it, i) => {
            const on = i === active;
            return (
              <button
                key={it.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${base}-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={`min-h-11 rounded-full border px-[18px] text-[13px] font-extrabold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry motion-reduce:transition-none ${
                  on ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-line-light bg-sr-blush-tint text-sr-mulberry hover:border-sr-mulberry'
                }`}
              >
                {it.title}
              </button>
            );
          })}
        </div>

        {items.map((it, i) => (
          <div
            key={it.title}
            role="tabpanel"
            id={`${base}-panel-${i}`}
            aria-labelledby={`${base}-tab-${i}`}
            tabIndex={0}
            hidden={i !== active}
            className="rounded-sr-row focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-mulberry"
          >
            {/* A manuscript leaf: the item's own title on a heading rule, then its text written on ruled lines (28px). */}
            <div className="border-s-[3px] border-sr-saffron bg-sr-blush-tint motion-safe:animate-sr-panel">
              <p className="flex items-baseline gap-3 border-b border-sr-mulberry/20 px-4 pb-2 pt-3">
                <span aria-hidden="true" className="shrink-0 text-sm font-black text-sr-gold-dark">
                  {fa(String(i + 1).padStart(2, '0'))}
                </span>
                <span className="text-[15px] font-black text-sr-mulberry">{it.title}</span>
              </p>
              <p className="bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_27px,theme(colors.sr.mulberry/10%)_27px,theme(colors.sr.mulberry/10%)_28px)] bg-[length:100%_28px] bg-local px-4 pb-[13px] pt-[6px] text-sm leading-[28px] text-sr-mulberry-ink">
                {it.body}
              </p>
            </div>
          </div>
        ))}

        <SrTrackedLink
          href={cta.href}
          area="cta"
          label={cta.label}
          className="group inline-flex min-h-11 w-fit items-center gap-2 rounded-full text-sm font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] transition-colors duration-150 hover:text-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
        >
          {cta.label}
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" />
        </SrTrackedLink>
      </div>
    </div>
  );
}
