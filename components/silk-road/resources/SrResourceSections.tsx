'use client';

// ============================================================================
// Component: components/silk-road/resources/SrResourceSections.tsx
// What is inside the file (spec 18 §5.3): numbered disclosure rows, one open
// at a time, the first open on load, the open one closes on a second press.
// <h3><button aria-expanded aria-controls> + a region. Closed panels stay in
// the server HTML (hidden). React 19.2 prints hidden="" for the string
// 'until-found', so after hydration an effect turns closed panels into
// hidden="until-found": find-in-page then reaches and opens them.
// No height animation: the panel's content fades and rises 4px.
// The sample is a real line from the file, beside a decorative empty box.
// ============================================================================
import React, { useEffect, useId, useRef, useState } from 'react';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import { focusNavy } from '@/components/silk-road/journal/ui';
import { toPersianDigits as fa } from '@/lib/fa/format';
import type { ResourceDetail } from '@/content/fa/resources';
import { resourceLabels as L } from '@/content/fa/resources';

export default function SrResourceSections({ sections }: { sections: ResourceDetail['sections'] }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(0);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const off = panels.current.map((el, i) => {
      if (!el) return () => {};
      const h = () => setOpen(i);
      el.addEventListener('beforematch', h);
      return () => el.removeEventListener('beforematch', h);
    });
    return () => off.forEach((f) => f());
  }, []);

  useEffect(() => {
    panels.current.forEach((el, i) => {
      if (el && i !== open) el.setAttribute('hidden', 'until-found');
    });
  }, [open]);

  return (
    <ol className="flex flex-col gap-2.5">
      {sections.map((s, i) => {
        const isOpen = open === i;
        const num = fa(String(i + 1).padStart(2, '0'));
        return (
          <li
            key={s.title}
            className={`rounded-sr-card border transition-colors duration-150 ${isOpen ? 'border-sr-gold-dark bg-sr-blush-tint' : 'border-sr-line-light bg-white hover:border-sr-gold-dark'}`}
          >
            <h3>
              <button
                type="button"
                id={`${id}-t${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-sr-card px-4 py-[15px] text-start ${focusNavy}`}
              >
                <span className="font-black text-sr-gold-ink">{num}</span>
                <span className="flex-1 text-base font-black text-sr-mulberry">
                  <SrLatin text={s.title} />
                </span>
                <span
                  aria-hidden="true"
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-sm font-black transition-transform duration-[250ms] motion-reduce:transition-none ${
                    isOpen ? 'rotate-90 bg-sr-mulberry text-sr-saffron' : 'border border-sr-control-edge bg-white text-sr-gold-ink'
                  }`}
                >
                  <span className={isOpen ? '-rotate-90' : ''}>{isOpen ? '−' : '+'}</span>
                </span>
              </button>
            </h3>
            <div
              id={`${id}-p${i}`}
              role="region"
              aria-labelledby={`${id}-t${i}`}
              hidden={!isOpen}
              ref={(el) => {
                panels.current[i] = el;
              }}
            >
              {/* Padding lives inside: hidden="until-found" keeps the box (content-visibility), not its padding. */}
              <div className={`px-4 pb-4 md:ps-10 ${isOpen ? 'motion-safe:animate-sr-panel' : ''}`}>
                <p className="text-sm leading-[1.9] text-sr-mulberry-ink">
                  <SrLatin text={s.body} />
                </p>
                {s.sample && (
                  <p className="mt-3 flex items-start gap-2.5 rounded-lg bg-white px-3 py-2.5 text-[13px] font-extrabold text-sr-mulberry">
                    <span aria-hidden="true" className="mt-1 h-3.5 w-3.5 shrink-0 rounded-[3px] border-[1.5px] border-sr-gold-dark" />
                    <span>
                      <span className="sr-only">{L.sample}: </span>«<SrLatin text={s.sample} />»
                    </span>
                  </p>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
