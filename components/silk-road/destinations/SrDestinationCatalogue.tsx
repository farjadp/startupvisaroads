'use client';
// ============================================================================
// Component: components/silk-road/destinations/SrDestinationCatalogue.tsx
// The interactive part of /fa/destinations (spec 01 §5): search with Persian
// normalisation, the region pills with counts, the live counter, the compare
// panel and the grid of fifteen cards, with the empty state.
//
//   · Every card and its guide link are in the server HTML; a filter only
//     adds `hidden` to the <li>, so the links never leave the page.
//   · URL state: ?region= and ?compare= (never the search text), written
//     with history.replaceState, read once on mount; #compare scrolls there.
//   · Cards arrive staggered (40 ms, eight steps, 500 ms). A card a filter
//     brings back replays the keyframe at 150 ms, opacity only: an animation
//     restarts by itself when display:none is lifted.
//   · Sticky below lg (under the 80 px header), static from lg.
//   · One tracking event, `destinations_compare`, with the two keys only.
// ============================================================================
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import SrDestinationCard from './SrDestinationCard';
import SrComparePanel from './SrComparePanel';
import SrEmptyState from '../SrEmptyState';
import type { DestinationEntry } from '@/lib/silk-road/compare';
import {
  REGIONS,
  clearSecond,
  matches,
  parseState,
  pick,
  serialiseState,
  setSlot,
  slotOf,
  swap,
  type Pair,
  type RegionFilter,
} from '@/lib/silk-road/destinations';
import { trackDestinationsCompare } from '@/lib/analytics';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { toPersianDigits as fa } from '@/lib/fa/format';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

/** First arrival, 40 ms apart, eight steps at most (literal classes for Tailwind). */
const STAGGER = [
  '[animation-delay:0ms]', '[animation-delay:40ms]', '[animation-delay:80ms]', '[animation-delay:120ms]',
  '[animation-delay:160ms]', '[animation-delay:200ms]', '[animation-delay:240ms]', '[animation-delay:280ms]', '[animation-delay:320ms]',
];

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function SrDestinationCatalogue({ entries }: { entries: DestinationEntry[] }) {
  const keys = useMemo(() => entries.map((e) => e.key), [entries]);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<RegionFilter>('all');
  const [pair, setPair] = useState<Pair | null>(null);
  const [swapGen, setSwapGen] = useState(0);
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(false);
  const [announce, setAnnounce] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const opener = useRef<string | null>(null);
  const pendingFocus = useRef(false);

  const total = entries.length;
  const inRegion = (e: DestinationEntry, r: RegionFilter) => r === 'all' || e.region === r;
  const visible = entries.filter((e) => inRegion(e, region) && matches(e, query));
  const counts = useMemo(
    () => Object.fromEntries(REGIONS.map((r) => [r, entries.filter((e) => e.region === r).length])) as Record<string, number>,
    [entries],
  );
  const countText = L.count(fa(String(visible.length)), fa(String(total)));

  // Read the URL once.
  useEffect(() => {
    const s = parseState(new URLSearchParams(window.location.search), keys);
    setRegion(s.region);
    setPair(s.pair);
    setReady(true);
    if (s.pair && window.location.hash === '#compare') pendingFocus.current = true;
    const t = setTimeout(() => setSettled(true), 1200);
    return () => clearTimeout(t);
  }, [keys]);

  // Write it on every change (replace, no history entries).
  useEffect(() => {
    if (!ready) return;
    const qs = serialiseState({ region, pair });
    const hash = pair && window.location.hash === '#compare' ? '#compare' : '';
    const next = `${window.location.pathname}${qs}${hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(window.history.state, '', next);
  }, [ready, region, pair]);

  // Bring the panel into view and put focus on its heading after it renders.
  useEffect(() => {
    if (!pendingFocus.current || !pair) return;
    pendingFocus.current = false;
    const h = headingRef.current;
    if (!h) return;
    document.getElementById('compare')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    // Opening with one destination: focus goes to the second picker (Stitch); otherwise the heading.
    const second = !pair[1] ? document.getElementById('compare-pick-2') : null;
    (second ?? h).focus({ preventScroll: true });
  }, [pair]);

  // The counter is announced 400 ms after typing stops; never on first load.
  const countSeen = useRef(false);
  useEffect(() => {
    if (!ready) return;
    if (!countSeen.current) {
      countSeen.current = true;
      return;
    }
    const t = setTimeout(() => setAnnounce(countText), 400);
    return () => clearTimeout(t);
  }, [countText, ready]);

  const commit = useCallback((next: Pair | null, prev: Pair | null) => {
    setPair(next);
    if (next?.[1] && (next[0] !== prev?.[0] || next[1] !== prev?.[1])) trackDestinationsCompare(next[0], next[1]);
  }, []);

  const onCompare = (k: string) => {
    opener.current = k;
    const next = pick(pair, k);
    pendingFocus.current = true;
    if (next === pair) {
      // Already in the pair: no change, just go to the panel.
      setPair((p) => (p ? [p[0], p[1]] : p));
      return;
    }
    commit(next, pair);
  };

  const close = () => {
    setPair(null);
    setSwapGen(0);
    const k = opener.current;
    requestAnimationFrame(() => {
      const btn = k ? document.querySelector<HTMLButtonElement>(`[data-compare="${k}"]`) : null;
      if (btn && !btn.closest('[hidden]')) btn.focus();
      else searchRef.current?.focus();
    });
  };

  const resetFilters = () => {
    setQuery('');
    setRegion('all');
    searchRef.current?.focus();
  };

  return (
    <div data-sr-destinations="" className="pb-16 md:pb-20">
      {/* Controls: sticky under the header below lg (spec 01 §7). */}
      <div
        role="search"
        aria-label={L.controls}
        className="sticky top-20 z-30 overflow-x-clip [@media(max-height:600px)]:static border-b border-sr-line-light bg-white/95 backdrop-blur lg:static lg:border-b-0 lg:bg-transparent lg:backdrop-blur-none"
      >
        <div className="mx-auto flex max-w-sr-wide flex-col gap-3 px-[5.5%] py-3 lg:flex-row lg:items-center lg:gap-5 lg:py-5">
          <div className="relative w-full lg:max-w-[420px]">
            <label htmlFor="destinations-search" className="sr-only">
              {L.searchLabel}
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-sr-ink-muted" />
            <input
              ref={searchRef}
              id="destinations-search"
              type="search"
              value={query}
              autoComplete="off"
              enterKeyHint="search"
              placeholder={L.searchPlaceholder}
              onChange={(ev) => setQuery(ev.target.value)}
              onKeyDown={(ev) => {
                if (ev.key === 'Escape' && query) {
                  ev.preventDefault();
                  setQuery('');
                }
              }}
              className={`min-h-[46px] w-full rounded-[10px] border border-sr-control-edge bg-white pe-12 ps-[42px] text-[15px] font-semibold text-sr-mulberry placeholder:text-sr-ink-muted [&::-webkit-search-cancel-button]:appearance-none ${focusNavy}`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                aria-label={L.searchClear}
                className={`absolute end-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-sr-mulberry hover:text-sr-mulberry-deep ${focusNavy}`}
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Region pills: one line that scrolls on phones, snapped, with a fade at the far edge. */}
          <div className="relative -mx-[5.5vw] min-w-0 lg:mx-0 lg:flex-1">
            <div role="group" aria-label={L.regionGroup} className="flex snap-x gap-2 overflow-x-auto px-[5.5vw] pb-0.5 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
              {(['all', ...REGIONS] as RegionFilter[]).map((r) => {
                const on = region === r;
                const n = r === 'all' ? total : counts[r];
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRegion(r)}
                    className={`inline-flex min-h-11 shrink-0 snap-start items-center whitespace-nowrap rounded-full border px-4 text-[13px] font-bold transition-colors duration-150 ${focusNavy} ${
                      on ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-control-edge bg-white text-sr-mulberry hover:border-sr-mulberry'
                    }`}
                  >
                    {L.regions[r]} ({fa(String(n))})
                  </button>
                );
              })}
            </div>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-0 w-10 bg-gradient-to-l from-white to-transparent lg:hidden" />
          </div>

          <p aria-hidden="true" className="shrink-0 text-[13px] font-extrabold text-sr-ink-muted">
            {countText}
          </p>
          <p role="status" className="sr-only">
            {announce}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-sr-wide px-[5.5%] pt-4 lg:pt-2">
        {pair && (
          <SrComparePanel
            entries={entries}
            pair={pair}
            swapGen={swapGen}
            headingRef={headingRef}
            onSlot={(slot, k) => commit(setSlot(pair, slot, k), pair)}
            onSwap={() => {
              setPair((p) => (p ? swap(p) : p));
              setSwapGen((g) => g + 1);
            }}
            onClearSecond={() => {
              setPair((p) => (p ? clearSecond(p) : p));
              document.getElementById('compare-pick-2')?.focus();
            }}
            onClose={close}
            onKeyDown={(ev) => {
              if (ev.key === 'Escape' && !(ev.target instanceof HTMLSelectElement)) {
                ev.preventDefault();
                close();
              }
            }}
          />
        )}

        <h2 id="destinations-grid" className="sr-only">
          {L.gridHeading}
        </h2>
        <ul aria-labelledby="destinations-grid" className="m-0 grid list-none grid-cols-1 gap-5 p-0 min-[720px]:grid-cols-2 lg:grid-cols-3 lg:gap-[26px]">
          {entries.map((e, i) => {
            const shown = visible.includes(e);
            const entry = settled
              ? 'motion-safe:animate-sr-card-in [--sr-rise:0px] [animation-duration:150ms]'
              : `motion-safe:animate-sr-card-in ${STAGGER[Math.min(i, 8)]}`;
            return (
              <li key={e.key} hidden={!shown} className={`m-0 p-0 ${entry}`}>
                <SrDestinationCard d={e} slot={slotOf(pair, e.key)} pairOpen={!!pair} onCompare={onCompare} headingId={`dest-${e.key}`} eager={i < 3} />
              </li>
            );
          })}
        </ul>

        {visible.length === 0 && (
          <SrEmptyState title={L.emptyTitle} body={L.emptyBody} action={{ label: L.emptyAction(fa(String(total))), onClick: resetFilters }} art="route" />
        )}
      </div>
    </div>
  );
}
