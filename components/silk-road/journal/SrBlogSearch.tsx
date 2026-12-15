'use client';
// ============================================================================
// Component: components/silk-road/journal/SrBlogSearch.tsx
// The magazine search (spec 09 §5b, 10 §5a). A real GET form to /fa/blog
// with `q`, so Enter works with JS off. With JS: an empty submit is stopped
// and the hint is said; from two characters, suggestions from
// /api/blog/suggest (same filter as the results page, max 6) in an ARIA 1.2
// combobox: ↓/↑ move (wrapping), Enter opens the active article or submits,
// Esc closes (second Esc clears), Tab and a click outside close. The count is
// said politely 400 ms after the last keystroke; nothing is said on load.
// The form is next/form (spec 16 open question 8): a client navigation with
// the route's loading UI, still a plain GET with JS off. While it is
// pending the button says «در حال جست‌وجو…» and a `sr:search-pending` event
// lets the results mark themselves busy (SrSearchBusy).
// `size="card"` (16): a visible label, a 48px field and a `meta` row under
// it (the status line); below 640px the button sits full width under the field.
// ============================================================================
import React, { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Form from 'next/form';
import { normaliseFa } from '@/lib/silk-road/destinations';
import { toPersianDigits } from '@/lib/fa/format';
import { minutesLabel } from '@/lib/silk-road/journal';
import { journalWords as w, focusNavy } from './ui';

type Suggestion = { slug: string; title: string; minutes: number };

export default function SrBlogSearch({
  defaultQuery = '',
  hidden = {},
  size = 'mast',
  placeholder = w.searchPlaceholder,
  hint,
  meta,
  className = '',
}: {
  defaultQuery?: string;
  /** Kept through the search (archive toolbar: category, sort). */
  hidden?: Record<string, string>;
  size?: 'mast' | 'toolbar' | 'card';
  placeholder?: string;
  /** A visible line under the field (archive: what the search covers). */
  hint?: string;
  /** card only: the row under the field (16: the status line and the clear link). */
  meta?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const uid = useId().replace(/:/g, '');
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultQuery);
  const [items, setItems] = useState<Suggestion[] | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [emptyHint, setEmptyHint] = useState(false);
  const [said, setSaid] = useState('');
  const [pending, setPending] = useState(false);

  // A new page arrives with new props and remounts or re-renders; a search
  // that lands on the same page (or fails) clears the pending state after 8 s.
  useEffect(() => {
    setPending(false);
  }, [defaultQuery]);
  useEffect(() => {
    if (!pending) return;
    const t = window.setTimeout(() => setPending(false), 8000);
    return () => window.clearTimeout(t);
  }, [pending]);

  // Suggestions: debounce 150 ms, abort the previous request; errors keep the panel closed.
  useEffect(() => {
    const q = value.trim();
    if (normaliseFa(q).length < 2) {
      setItems(null);
      setOpen(false);
      setSaid('');
      return;
    }
    const ctl = new AbortController();
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/blog/suggest?q=${encodeURIComponent(q)}`, { signal: ctl.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { items: Suggestion[] };
        setItems(data.items);
        setActive(-1);
        setOpen(document.activeElement === inputRef.current);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          setItems(null);
          setOpen(false);
        }
      } finally {
        if (!ctl.signal.aborted) setLoading(false);
      }
    }, 150);
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [value]);

  // The count is said once typing pauses.
  useEffect(() => {
    if (!open || !items) return;
    const t = window.setTimeout(() => setSaid(items.length ? w.suggestCount(toPersianDigits(items.length)) : ''), 400);
    return () => window.clearTimeout(t);
  }, [open, items]);

  // Click outside closes.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const list = items ?? [];
  const listId = `${uid}-list`;
  const hintId = `${uid}-hint`;
  const optId = (i: number) => `${uid}-opt-${i}`;

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!list.length) return;
      e.preventDefault();
      setOpen(true);
      const n = list.length;
      setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % n : a <= 0 ? n - 1 : a - 1));
    } else if (e.key === 'Enter' && open && active >= 0 && list[active]) {
      e.preventDefault();
      setOpen(false);
      router.push(`/fa/blog/${list[active].slug}`);
    } else if (e.key === 'Escape') {
      // First Esc only closes the list: stop the search input's native clear.
      if (open) {
        e.preventDefault();
        setOpen(false);
      } else setValue('');
      setActive(-1);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const q = value.trim();
    if (!q) {
      e.preventDefault();
      setEmptyHint(true);
      inputRef.current?.focus();
      return;
    }
    if (pending) {
      e.preventDefault();
      return;
    }
    setOpen(false);
    // The form's own GET carries q and the hidden fields; the server trims what it reads.
    if (q !== value) setValue(q);
    setPending(true);
    window.dispatchEvent(new Event('sr:search-pending'));
  };

  const mast = size === 'mast';
  const card = size === 'card';
  // card: one pill from 640px; below it the field and the button are two full-width pills.
  const shell = card
    ? 'flex items-stretch max-sm:flex-col max-sm:gap-2 sm:overflow-hidden sm:rounded-full sm:border sm:border-sr-control-edge sm:bg-white sm:transition-colors sm:duration-150 sm:focus-within:border-sr-navy'
    : `flex items-stretch overflow-hidden rounded-full border border-sr-control-edge bg-white transition-colors duration-150 focus-within:border-sr-navy ${mast ? 'shadow-sr-card' : ''}`;
  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <Form action="/fa/blog" role="search" onSubmit={onSubmit} className="flex flex-col gap-1.5">
        <label htmlFor={`${uid}-q`} className={card ? 'mb-1 text-[13px] font-extrabold text-sr-navy' : 'sr-only'}>
          {card ? w.searchCardLabel : w.searchLabel}
        </label>
        <div className={shell}>
          {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
          <input
            ref={inputRef}
            id={`${uid}-q`}
            name="q"
            type="search"
            dir="auto"
            autoComplete="off"
            enterKeyHint="search"
            maxLength={100}
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              setValue(e.target.value);
              setEmptyHint(false);
            }}
            onFocus={() => items !== null && normaliseFa(value.trim()).length >= 2 && setOpen(true)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && active >= 0 ? optId(active) : undefined}
            aria-describedby={hint || emptyHint ? hintId : undefined}
            className={
              card
                ? 'min-h-12 min-w-0 flex-1 bg-transparent px-5 text-[15px] font-bold text-sr-navy outline-none placeholder:font-normal placeholder:text-sr-ink-muted max-sm:rounded-full max-sm:border max-sm:border-sr-control-edge max-sm:bg-white max-sm:focus:border-sr-navy [&::-webkit-search-cancel-button]:cursor-pointer'
                : 'min-h-11 min-w-0 flex-1 bg-transparent px-5 text-[14.5px] text-sr-navy outline-none placeholder:text-sr-ink-muted [&::-webkit-search-cancel-button]:cursor-pointer'
            }
          />
          <button
            type="submit"
            aria-disabled={pending || undefined}
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-sr-navy text-white transition-colors duration-150 hover:bg-sr-deep aria-disabled:cursor-progress ${focusNavy} ${
              card ? 'min-h-12 px-[22px] text-sm font-extrabold sm:m-0.5 sm:min-h-11 max-sm:w-full' : 'm-0.5 min-h-11 px-5 text-[13.5px] font-extrabold'
            }`}
          >
            {pending ? w.searchPending : w.searchButton}
          </button>
        </div>
        {/* Always in the DOM so the empty-submit hint is announced; the card shows it only when there is one. */}
        <p
          id={hintId}
          aria-live="polite"
          className={`ps-5 text-[12.5px] leading-[1.7] ${card && !emptyHint ? 'sr-only' : 'min-h-[1lh]'} ${emptyHint ? 'font-bold text-sr-danger' : 'text-sr-ink-muted'}`}
        >
          {emptyHint ? w.searchEmpty : hint ?? ''}
        </p>
      </Form>
      {card && meta && <div className="mt-3 min-h-[1lh] border-t border-sr-mist pt-2.5">{meta}</div>}

      <div
        id={listId}
        role="listbox"
        aria-label={w.searchLabel}
        hidden={!open}
        className={`absolute inset-x-0 ${card ? 'top-[84px] max-sm:top-[64px]' : 'top-[52px]'} z-30 max-h-[60vh] overflow-y-auto rounded-[14px] border border-sr-line-light bg-white p-1.5 shadow-sr-popover motion-safe:animate-sr-panel [animation-duration:150ms] ${loading ? 'opacity-60' : ''}`}
      >
        {list.map((s, i) => (
          <div
            key={s.slug}
            id={optId(i)}
            role="option"
            aria-selected={i === active}
            onPointerEnter={() => setActive(i)}
            className={`rounded-[10px] ${i === active ? 'bg-sr-blush-tint' : ''}`}
          >
            <a href={`/fa/blog/${s.slug}`} tabIndex={-1} className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-[14px] font-bold leading-[1.6] text-sr-navy">
              <span className="line-clamp-2">{s.title}</span>
              <span className="shrink-0 text-xs font-extrabold text-sr-gold-ink">{minutesLabel(s.minutes)}</span>
            </a>
          </div>
        ))}
        {items && items.length === 0 && (
          <p role="status" className="px-3 py-2.5 text-[13.5px] leading-[1.8] text-sr-ink-muted">
            {w.suggestNone}
          </p>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}
