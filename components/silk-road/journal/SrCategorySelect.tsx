'use client';
// ============================================================================
// Component: components/silk-road/journal/SrCategorySelect.tsx
// The category filter of the search results (spec 16 §5e). A GET form, never
// a link, so crawlers never find the combinations: with JS a change submits
// at once, without JS the «اعمال» button in <noscript> does. «همه‌ی دسته‌ها»
// sends no param; q and sort are kept, page drops to 1. Categories with no
// match for the current search are disabled (the selected one never is).
// ============================================================================
import React, { useId, useRef } from 'react';
import { toPersianDigits } from '@/lib/fa/format';
import type { CategoryItem } from '@/lib/silk-road/journal';
import { journalWords as w, focusNavy } from './ui';

export default function SrCategorySelect({
  value,
  options,
  allCount,
  hidden,
}: {
  value: string;
  /** Every category with a live article, counts for the current search, count order. */
  options: CategoryItem[];
  allCount: number;
  hidden: Record<string, string>;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action="/fa/blog" method="get" className="flex items-center gap-2 max-md:w-full">
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <label htmlFor={id} className="sr-only">
        {w.categorySelect}
      </label>
      <select
        id={id}
        name="category"
        defaultValue={value}
        onChange={(e) => {
          e.currentTarget.disabled = e.currentTarget.value === '';
          formRef.current?.requestSubmit();
        }}
        className={`min-h-11 rounded-lg border border-sr-control-edge bg-white pe-8 ps-3 text-[13px] font-bold text-sr-navy max-md:flex-1 md:min-h-[38px] ${focusNavy}`}
      >
        <option value="">{`${w.allCategories} (${toPersianDigits(allCount)})`}</option>
        {options.map((c) => (
          <option key={c.slug} value={c.slug} disabled={c.count === 0 && c.slug !== value}>
            {`${c.label} (${toPersianDigits(c.count)})`}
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
