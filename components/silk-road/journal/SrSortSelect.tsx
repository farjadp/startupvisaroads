'use client';
// ============================================================================
// Component: components/silk-road/journal/SrSortSelect.tsx
// Archive sort (spec 10 §5d): a GET form, so it is a form and never a link
// (crawlers never discover sort URLs). «جدیدترین» sends no param;
// «قدیمی‌ترین» sends sort=oldest. With JS a change submits at once; without
// JS the «اعمال» button in <noscript> submits. q and category are kept;
// page drops back to 1. `options` (spec 16): a search adds «مرتبط‌ترین» as
// the default and sends sort=newest for «جدیدترین»; the first option always
// sends no param.
// ============================================================================
import React, { useId, useRef } from 'react';
import { journalWords as w, focusNavy } from './ui';

export type SortOption = { value: string; label: string };

/** The archive's two orders (10); the first sends no param. */
export const ARCHIVE_SORTS: SortOption[] = [
  { value: '', label: w.sortNewest },
  { value: 'oldest', label: w.sortOldest },
];

export default function SrSortSelect({
  value,
  hidden,
  options = ARCHIVE_SORTS,
}: {
  /** The selected option's value ('' = the first, default order). */
  value: string;
  hidden: Record<string, string>;
  options?: SortOption[];
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action="/fa/blog" method="get" className="flex items-center gap-2 max-[479px]:w-full">
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <label htmlFor={id} className="text-[13px] font-bold text-sr-ink-muted">
        {w.sortLabel}
      </label>
      <select
        id={id}
        name="sort"
        defaultValue={options.some((o) => o.value === value) ? value : ''}
        onChange={(e) => {
          // The first option is the default: send no sort param at all.
          e.currentTarget.disabled = e.currentTarget.value === '';
          formRef.current?.requestSubmit();
        }}
        className={`min-h-11 rounded-full border border-sr-control-edge bg-white pe-9 ps-4 text-[13.5px] font-bold text-sr-navy max-[479px]:flex-1 ${focusNavy}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className={`min-h-11 rounded-full bg-sr-navy px-4 text-[13px] font-extrabold text-white ${focusNavy}`}>
          {w.apply}
        </button>
      </noscript>
    </form>
  );
}
