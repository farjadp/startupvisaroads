// ============================================================================
// Component: components/silk-road/journal/SrCategoryIndex.tsx
// The magazine's category index (spec 09 §5a, 10 §5b, 11 §5h). Links only,
// server-rendered, so every category URL is in the HTML.
//   bar  (09) a scrolling chip row under the masthead, no counts.
//   rail (10, 11) a vertical list with counts in Persian digits; a category
//        with no match for the current search is shown at 45 % and is not a
//        link (aria-disabled), so the list keeps its shape.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { toPersianDigits } from '@/lib/fa/format';
import { focusNavy } from './ui';

export type IndexItem = { slug: string; label: string; count?: number; href: string; current?: boolean; disabled?: boolean };

export default function SrCategoryIndex({
  layout,
  label,
  heading,
  items,
  all,
  clear,
}: {
  layout: 'bar' | 'rail';
  /** nav aria-label */
  label: string;
  /** rail: visible heading (h2) */
  heading?: string;
  items: IndexItem[];
  all: { label: string; href: string; count?: number; current?: boolean };
  clear?: { label: string; href: string } | null;
}) {
  if (layout === 'bar')
    return (
      <nav aria-label={label} className="-mx-5 md:mx-0">
        <ul className="flex gap-2 overflow-x-auto scroll-px-5 px-5 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:px-0 max-md:[mask-image:linear-gradient(to_left,transparent_0,#000_24px)]">
          {[{ ...all, slug: '', disabled: false }, ...items].map((c) => {
            const cls = `inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[13.5px] font-extrabold transition-colors duration-150 md:min-h-10 ${focusNavy} ${
              c.current ? 'border-sr-navy bg-sr-navy text-sr-saffron-soft' : 'border-sr-line-light bg-white text-sr-navy hover:border-sr-saffron hover:bg-sr-blush-tint'
            }`;
            const n = c.count !== undefined ? <span className="font-sr-num text-[12px] tabular-nums opacity-80">{toPersianDigits(c.count)}</span> : null;
            return (
              <li key={c.slug || 'all'} className="shrink-0">
                {c.disabled ? (
                  <span aria-disabled="true" className={`${cls} opacity-45`}>
                    {c.label}
                    {n}
                  </span>
                ) : (
                  <Link href={c.href} aria-current={c.current ? 'page' : undefined} className={cls}>
                    {c.label}
                    {n}
                  </Link>
                )}
              </li>
            );
          })}
          {clear && (
            <li className="shrink-0">
              <Link href={clear.href} className={`inline-flex min-h-11 items-center px-3 text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                {clear.label}
              </Link>
            </li>
          )}
        </ul>
      </nav>
    );

  const row = (c: { label: string; href: string; count?: number; current?: boolean; disabled?: boolean }, key: string) => {
    const count = c.count !== undefined ? <span className="font-sr-num text-[12.5px] font-extrabold tabular-nums">{toPersianDigits(c.count)}</span> : null;
    const base = 'flex min-h-11 items-center justify-between gap-3 rounded-[10px] px-3 text-[14px] font-bold leading-[1.5] transition-colors duration-150';
    return (
      <li key={key}>
        {c.disabled ? (
          <span aria-disabled="true" className={`${base} text-sr-navy opacity-45`}>
            <span>{c.label}</span>
            {count}
          </span>
        ) : (
          <Link
            href={c.href}
            aria-current={c.current ? 'page' : undefined}
            className={`${base} ${focusNavy} ${c.current ? 'bg-sr-navy text-white motion-safe:-translate-x-1 motion-safe:transition-[transform,background-color] [&>span:last-child]:text-sr-saffron-soft' : 'text-sr-navy hover:bg-sr-blush-tint [&>span:last-child]:text-sr-gold-ink'}`}
          >
            <span>{c.label}</span>
            {count}
          </Link>
        )}
      </li>
    );
  };

  return (
    <nav aria-label={label} className="rounded-sr-panel border border-sr-line-light bg-white p-4 shadow-sr-card">
      {heading && <h2 className="mb-2 px-3 text-[15px] font-black text-sr-navy">{heading}</h2>}
      <ul className="flex flex-col gap-0.5">
        {row(all, 'all')}
        {items.map((c) => row(c, c.slug))}
      </ul>
      {clear && (
        <Link href={clear.href} className={`mt-3 inline-flex min-h-11 items-center px-3 text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
          {clear.label}
        </Link>
      )}
    </nav>
  );
}
