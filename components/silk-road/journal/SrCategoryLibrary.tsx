'use client';
// ============================================================================
// Component: components/silk-road/journal/SrCategoryLibrary.tsx
// The category page's shelf (spec 11 §5a–5f): country tabs (only when the
// tags support them), a search and sort that filter the server-rendered
// list in place, and the sidebar guides, the selected country's card
// highlighted. The category page is unpaginated, so every article link is
// already in the server HTML; a filter only hides rows (their links stay)
// and creates no URL. Without JS the form submits to the archive
// (/fa/blog?category=…&q=…), template 10's server search.
// Nothing is announced on load: the status region starts empty.
// ============================================================================
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import { toPersianDigits } from '@/lib/fa/format';
import { shelfView, type CountryFacet, type ShelfRow, type ShelfSort } from '@/lib/silk-road/journal';
import SrRouteMark from './SrRouteMark';
import { journalWords as w, focusNavy } from './ui';

const wrap = 'mx-auto w-full max-w-sr-desk px-5 md:px-8 min-[1344px]:px-0';
const SORT_LABEL: Record<ShelfSort, string> = { newest: w.sortNewest, oldest: w.sortOldest, shortest: w.sortShortest };

export default function SrCategoryLibrary({
  slug,
  rows,
  facet,
  guides,
  guidesSub,
  shelves,
  archiveHref,
}: {
  slug: string;
  rows: (ShelfRow & { node: React.ReactNode })[];
  facet: Pick<CountryFacet, 'countries'> | null;
  /** Sidebar guide cards, keyed by atlas key so the selected country's card can be marked. */
  guides: { key: string; node: React.ReactNode }[];
  guidesSub: string | null;
  /** «دسته‌های دیگر», server-rendered. */
  shelves: React.ReactNode;
  archiveHref: string;
}) {
  const [country, setCountry] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ShelfSort>('newest');
  const [status, setStatus] = useState('');
  const touched = useRef(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const ids = { search: useId(), sort: useId() };

  // Search filters after 150 ms of quiet; the status line follows after 400 ms.
  useEffect(() => {
    const t = setTimeout(() => setQuery(q), 150);
    return () => clearTimeout(t);
  }, [q]);

  const visible = useMemo(() => shelfView(rows, { country, q: query, sort }), [rows, country, query, sort]);
  const countryName = facet?.countries.find((c) => c.key === country)?.name ?? '';

  useEffect(() => {
    if (!touched.current) return;
    const n = toPersianDigits(visible.length);
    const t = setTimeout(() => {
      if (query.trim()) setStatus(`${n} مقاله برای «${query.trim()}»${countryName ? ` در ${countryName}` : ''}`);
      else if (countryName) setStatus(`${n} مقاله در ${countryName}`);
      else setStatus(`${n} مقاله، ${SORT_LABEL[sort]}`);
    }, 400);
    return () => clearTimeout(t);
  }, [visible.length, query, countryName, sort]);

  const touch = () => {
    touched.current = true;
  };
  const clear = () => {
    touch();
    setCountry('');
    setQ('');
    setQuery('');
    setSort('newest');
    searchRef.current?.focus();
  };

  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const shown = new Set(visible);
  const ordered = [...visible.map((s) => bySlug.get(s)!), ...rows.filter((r) => !shown.has(r.slug))];

  return (
    <>
      <div className="border-b border-sr-line-light bg-sr-blush-tint">
        <div className={`${wrap} flex flex-col gap-1 py-1.5 md:flex-row md:items-center md:justify-between md:gap-6`}>
          {facet ? (
            <div
              role="group"
              aria-label={w.countriesLabel}
              className="-mx-5 flex min-w-0 gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden max-md:[mask-image:linear-gradient(to_left,transparent_0,#000_24px)]"
            >
              {[{ key: '', name: w.allCountries, flag: null, count: rows.length }, ...facet.countries].map((c) => {
                const on = country === c.key;
                return (
                  <button
                    key={c.key || 'all'}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      touch();
                      setCountry(c.key);
                    }}
                    className={`inline-flex min-h-[52px] shrink-0 items-center gap-2 border-b-[3px] px-3.5 text-[14px] font-extrabold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sr-navy ${
                      on ? 'border-sr-saffron bg-white text-sr-deep' : 'border-transparent text-sr-navy hover:bg-white/70 hover:text-sr-deep'
                    }`}
                  >
                    {c.flag && <Flag code={c.flag} className="h-3.5 w-5 rounded-[2px]" />}
                    {c.name}
                    <span className={`rounded-full px-2 py-0.5 font-sr-num text-[12px] tabular-nums ${on ? 'bg-sr-navy text-sr-saffron-soft' : 'bg-white text-sr-navy'}`}>{toPersianDigits(c.count)}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span />
          )}
          <Link href={archiveHref} className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 self-end text-[13.5px] font-extrabold text-sr-navy underline-offset-4 hover:underline md:self-auto ${focusNavy}`}>
            {w.archiveLink} <span aria-hidden="true">←</span>
          </Link>
        </div>
      </div>

      <div className="bg-white">
        <div className={`${wrap} grid gap-10 pb-14 pt-7 lg:grid-cols-[minmax(0,1fr)_316px] lg:gap-11`}>
          <div className="min-w-0">
            <form
              action="/fa/blog"
              method="get"
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="flex flex-wrap items-center gap-3 border-b border-sr-line-light pb-4"
            >
              <input type="hidden" name="category" value={slug} />
              <label htmlFor={ids.search} className="sr-only">
                {w.searchCategory}
              </label>
              <div className="relative min-w-0 flex-1 basis-full sm:basis-[280px]">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-sr-ink-muted stroke-2">
                  <circle cx="9" cy="9" r="6" />
                  <path d="M14 14l4 4" />
                </svg>
                <input
                  ref={searchRef}
                  id={ids.search}
                  type="search"
                  name="q"
                  dir="auto"
                  enterKeyHint="search"
                  autoComplete="off"
                  value={q}
                  placeholder={w.searchCategoryPlaceholder}
                  onChange={(e) => {
                    touch();
                    setQ(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && q) {
                      e.preventDefault();
                      touch();
                      setQ('');
                    }
                  }}
                  className={`min-h-11 w-full rounded-full border border-sr-control-edge bg-white pe-4 ps-11 text-[14.5px] text-sr-ink placeholder:text-sr-ink-muted focus:border-sr-navy ${focusNavy}`}
                />
              </div>
              <div className="flex items-center gap-2 max-sm:w-full">
                <label htmlFor={ids.sort} className="text-[13px] font-bold text-sr-ink-muted">
                  {w.sortLabel}
                </label>
                <select
                  id={ids.sort}
                  name="sort"
                  value={sort}
                  onChange={(e) => {
                    touch();
                    setSort(e.target.value as ShelfSort);
                  }}
                  className={`min-h-11 rounded-full border border-sr-control-edge bg-white pe-9 ps-4 text-[13.5px] font-bold text-sr-navy max-sm:flex-1 ${focusNavy}`}
                >
                  {(['newest', 'oldest', 'shortest'] as ShelfSort[]).map((s) => (
                    <option key={s} value={s}>
                      {SORT_LABEL[s]}
                    </option>
                  ))}
                </select>
                <noscript>
                  <button type="submit" className={`min-h-11 rounded-full bg-sr-navy px-4 text-[13px] font-extrabold text-white ${focusNavy}`}>
                    {w.apply}
                  </button>
                </noscript>
              </div>
              {/* The masthead already states the total (live count line); only a narrowed shelf shows its own count. */}
              {visible.length !== rows.length && <p className="text-[13px] font-bold text-sr-ink-muted sm:ms-auto">{`${toPersianDigits(visible.length)} مقاله`}</p>}
            </form>
            <p role="status" className="sr-only">
              {status}
            </p>

            <ul>
              {ordered.map((r) => (
                <li key={r.slug} hidden={!shown.has(r.slug)}>
                  {r.node}
                </li>
              ))}
            </ul>

            {visible.length === 0 && (
              <div className="mt-8 flex flex-col items-center gap-4 rounded-sr-panel border border-sr-line-light bg-white px-5 py-12 text-center shadow-sr-card">
                <SrRouteMark className="h-[22px] w-[132px]" />
                <p className="text-[19px] font-black leading-[1.5] text-sr-navy">{w.emptyCategoryFilter}</p>
                <p className="max-w-[46ch] text-sm leading-[1.85] text-sr-ink-muted">{w.emptyCategoryFilterBody}</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={clear} className={`inline-flex min-h-11 items-center rounded-full bg-sr-navy px-6 text-sm font-extrabold text-white hover:bg-sr-deep ${focusNavy}`}>
                    {w.clearFilters}
                  </button>
                  {query.trim() && (
                    <Link href={`/blog?q=${encodeURIComponent(query.trim())}`} className={`inline-flex min-h-11 items-center px-3 text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                      {w.searchWholeJournal}
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          <aside aria-labelledby={guides.length > 0 ? 'sr-shelf-guides' : undefined} aria-label={guides.length > 0 ? undefined : w.otherShelves} className="min-w-0">
            <div className="flex flex-col gap-7 lg:max-h-[calc(100dvh-128px)] lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin] [@media(min-height:760px)]:lg:sticky [@media(min-height:760px)]:lg:top-[104px] [@media(max-height:759px)]:lg:max-h-none">
              {guides.length > 0 && (
                <section>
                  <h2 id="sr-shelf-guides" className="text-[19px] font-black text-sr-navy">
                    {w.guidesHeading}
                  </h2>
                  {guidesSub && <p className="mt-1 text-[13.5px] leading-[1.8] text-sr-ink-muted">{guidesSub}</p>}
                  <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-1">
                    {guides.map((g) => {
                      const on = Boolean(country) && g.key === country;
                      return (
                        <li key={g.key} className={`relative rounded-sr-card transition-shadow duration-150 ${on ? 'shadow-[0_0_0_2px_theme(colors.sr.saffron)]' : ''}`}>
                          {g.node}
                          {on && (
                            <span className="absolute -top-2.5 end-3 rounded-full bg-sr-navy px-2.5 py-0.5 text-[11.5px] font-extrabold text-sr-saffron-soft">{w.selectedCountry}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
              {shelves}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
