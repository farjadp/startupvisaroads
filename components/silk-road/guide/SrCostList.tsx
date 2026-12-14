// ============================================================================
// Component: components/silk-road/guide/SrCostList.tsx
// The side-cost list (spec 04 §5.6): each live «label — text» bullet becomes
// a row whose label opens its text. <details>, so it works without JS and
// every word stays in the HTML; «+» turns to «×» when open. A bullet that
// does not split stays a plain row.
// ============================================================================
import React from 'react';
import { splitCostItem } from '@/lib/silk-road/specialist';
import SrLatin from './SrLatin';

export default function SrCostList({ items }: { items: string[] }) {
  return (
    <ul className="not-prose m-0 list-none divide-y divide-sr-line-light rounded-sr-panel border border-sr-line-light bg-white p-0">
      {items.map((b) => {
        const split = splitCostItem(b);
        if (!split) {
          return (
            <li key={b} className="m-0 px-4 py-3.5 text-[15px] leading-[1.95] text-sr-mulberry-ink">
              <SrLatin text={b} />
            </li>
          );
        }
        return (
          <li key={b} className="m-0 p-0">
            <details className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-sr-row px-4 py-2.5 text-[15px] font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-blush-tint focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sr-mulberry [&::-webkit-details-marker]:hidden">
                <span>
                  <SrLatin text={split.label} />
                </span>
                <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-sr-line-light text-base text-sr-mulberry transition-transform duration-200 group-open:rotate-45 group-open:border-sr-saffron motion-reduce:transition-none">
                  +
                </span>
              </summary>
              <p className="m-0 px-4 pb-4 text-[15px] leading-[1.95] text-sr-mulberry-ink motion-safe:group-open:animate-sr-panel">
                <SrLatin text={split.text} />
              </p>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
