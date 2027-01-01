'use client';
// ============================================================================
// Component: components/silk-road/destinations/SrRouteExplorer.tsx
// The route comparison on /en/destinations and /fa/destinations (17 Dec 2026):
// every route in lib/routes-v2 as one row of a real <table>.
//
//   · Server HTML: the whole table, every row and every guide link, in the
//     data's order. Search, type chips and the quick filter never remove a
//     row from the DOM: a filtered row gets `hidden`, an unmatched row is
//     dimmed. Sorting reorders the rows.
//   · "Which fits you": three answers (goal, money, passport) and an open-only
//     switch light up the matching rows with a "Fits" stamp and count them.
//   · Pick up to three rows to compare: the tray draws bars for the numbers
//     (first money line in about USD, conditions, deciding conditions,
//     sources), each against the largest of the picked, and lists the text
//     lines (processing, residence, authority) side by side.
//   · Motion: bars grow, the stamp presses, the counter ticks; all of it off
//     under prefers-reduced-motion (motion-safe / motion-reduce).
// No tracking, no URL state. Words: content/silk-road/route-compare.ts.
// ============================================================================
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Medal, ListChecks, Search, ShieldAlert, Sparkles, X, Library } from 'lucide-react';
import { Link } from '@/navigation';
import SrStamp from '../SrStamp';
import {
  FX_DATE,
  NO_FIT,
  blockedPassports,
  fits,
  isFitActive,
  sortRows,
  type BadgeKey,
  type Budget,
  type Fit,
  type Goal,
  type MoneyView,
  type RouteRow,
  type SortDir,
  type SortKey,
} from '@/lib/silk-road/route-compare';
import { normaliseFa } from '@/lib/silk-road/destinations';
import type { V2Family } from '@/lib/routes-v2';
import { passportName, routeCompareCopy } from '@/lib/i18n/ru/compare';

const MAX_PICKS = 3;
const FAMILIES: V2Family[] = ['startup', 'entrepreneur', 'talent', 'express', 'study'];
const GOALS: Goal[] = ['any', 'startup', 'business', 'talent', 'study'];
const BUDGETS: Budget[] = ['any', 25_000, 100_000, 500_000];

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';

const STATUS_PILL: Record<RouteRow['status'], string> = {
  open: 'bg-sr-mist text-sr-mulberry border-sr-line-light',
  limited: 'bg-sr-parchment text-sr-gold-ink border-sr-parchment-edge',
  paused: 'bg-sr-danger-tint text-sr-danger border-sr-danger/40',
  closed: 'bg-sr-danger-tint text-sr-danger border-sr-danger/40',
};

const BADGE_ICON: Record<BadgeKey, React.ReactNode> = {
  lowestMoney: <Medal aria-hidden="true" className="h-3.5 w-3.5" />,
  shortestList: <ListChecks aria-hidden="true" className="h-3.5 w-3.5" />,
  bestSourced: <Library aria-hidden="true" className="h-3.5 w-3.5" />,
};

/** Three bar fills, one per picked route, in pick order. */
const BAR_FILL = ['bg-sr-mulberry', 'bg-sr-saffron', 'bg-sr-gold-dark'];
const BAR_DOT = ['bg-sr-mulberry', 'bg-sr-saffron', 'bg-sr-gold-dark'];

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** Counts up to `value` in ~400 ms; jumps straight there under reduced motion. */
function useTicker(value: number, reduced: boolean): number {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced) {
      setShown(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 400);
      setShown(Math.round(a + (value - a) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);
  return shown;
}

export default function SrRouteExplorer({ rows, locale }: { rows: RouteRow[]; locale: 'en' | 'fa' | 'ru' }) {
  const C = routeCompareCopy(locale);
  const reduced = useReducedMotion();
  const nf = useMemo(() => new Intl.NumberFormat(C.numberLocale, { maximumFractionDigits: 2 }), [C.numberLocale]);
  const df = useMemo(() => new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : locale === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), [locale]);
  const collator = useMemo(() => new Intl.Collator(locale), [locale]);
  const n = (v: number) => nf.format(v);
  const date = (iso: string) => (iso ? df.format(new Date(`${iso}T00:00:00Z`)) : '');
  const money = (m: MoneyView) => `${n(m.amount)} ${C.currency[m.currency]}`;
  const countryName = (c: RouteRow['country']) => C.countries[c];

  const [query, setQuery] = useState('');
  const [types, setTypes] = useState<V2Family[]>([]);
  const [fit, setFit] = useState<Fit>(NO_FIT);
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir } | null>(null);
  const [picks, setPicks] = useState<string[]>([]);
  const [grown, setGrown] = useState(false);

  const haystacks = useMemo(
    () => new Map(rows.map((r) => [r.key, normaliseFa([r.name, r.agency, C.countries[r.country], C.families[r.family], r.key, r.country].join(' | '))])),
    [rows, C],
  );
  const q = normaliseFa(query.trim());
  const visible = (r: RouteRow) => (!q || haystacks.get(r.key)!.includes(q)) && (!types.length || types.includes(r.family));
  const fitOn = isFitActive(fit);
  const ordered = useMemo(() => (sort ? sortRows(rows, sort.key, sort.dir, countryName, collator) : rows), [rows, sort, collator]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownCount = rows.filter(visible).length;
  const fitCount = rows.filter((r) => fits(r, fit)).length;
  const fitTicker = useTicker(fitCount, reduced);
  const passports = useMemo(() => blockedPassports(rows), [rows]);
  const picked = picks.map((k) => rows.find((r) => r.key === k)!).filter(Boolean);

  // Bars grow from zero each time the picked set changes.
  useEffect(() => {
    setGrown(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGrown(true)));
    return () => cancelAnimationFrame(id);
  }, [picks]);

  // The floating pill only stands in for the tray while the tray is off screen;
  // over the tray it would cover the bars it points to.
  const trayRef = useRef<HTMLDivElement>(null);
  const [trayInView, setTrayInView] = useState(false);
  useEffect(() => {
    const el = trayRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setTrayInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The tray sits above the table and grows or shrinks with each pick from a
  // row; keep the box that was used where it was, so neither the pointer nor
  // keyboard focus is thrown off screen (scroll anchoring does not cover this
  // when the tray itself is on screen, and Safari has none).
  const keepInPlace = useRef<{ el: HTMLElement; top: number } | null>(null);
  useLayoutEffect(() => {
    const k = keepInPlace.current;
    keepInPlace.current = null;
    if (!k) return;
    const delta = k.el.getBoundingClientRect().top - k.top;
    if (Math.abs(delta) > 1) window.scrollBy(0, delta);
  }, [picks]);
  const pickFromRow = (k: string, el: HTMLElement) => {
    keepInPlace.current = { el, top: el.getBoundingClientRect().top };
    togglePick(k);
  };

  const togglePick = (k: string) =>
    setPicks((p) => (p.includes(k) ? p.filter((x) => x !== k) : p.length >= MAX_PICKS ? p : [...p, k]));
  const toggleType = (f: V2Family) => setTypes((t) => (t.includes(f) ? t.filter((x) => x !== f) : [...t, f]));
  const sortBy = (key: SortKey) =>
    setSort((s) => (s?.key === key ? (s.dir === 'asc' ? { key, dir: 'desc' } : null) : { key, dir: key === 'sources' || key === 'checked' ? 'desc' : 'asc' }));

  const SortHead = ({ k, label, className = '' }: { k: SortKey; label: string; className?: string }) => {
    const active = sort?.key === k;
    const Icon = !active ? ArrowUpDown : sort!.dir === 'asc' ? ArrowUp : ArrowDown;
    return (
      <th scope="col" aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={`px-3 py-3 text-start align-bottom text-xs font-black ${className}`}>
        <button type="button" onClick={() => sortBy(k)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm text-start hover:text-sr-saffron ${focusGold}`}>
          <span className="sr-only">{C.table.sortBy(C.table.sortable[k] ?? label)}: </span>
          <span aria-hidden="true">{label}</span>
          <Icon aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-sr-saffron' : 'opacity-60'}`} />
        </button>
      </th>
    );
  };

  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[13px] font-extrabold transition-colors duration-150 ${focusNavy} ${
      on ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-mulberry'
    }`;
  const quizChip = (on: boolean) =>
    `inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[13px] font-extrabold transition-[background-color,border-color,color,transform] duration-150 motion-safe:active:scale-95 ${focusGold} ${
      on ? 'border-sr-saffron bg-sr-saffron text-sr-mulberry-deep' : 'border-white/30 text-white hover:border-sr-saffron hover:text-sr-saffron'
    }`;

  const metrics: { key: 'usd' | 'criteria' | 'deciding' | 'sources'; value: (r: RouteRow) => number | null; text: (r: RouteRow) => string }[] = [
    { key: 'usd', value: (r) => r.usd, text: (r) => (r.usd === null ? C.tray.noValue : `${C.table.about} ${n(r.usd)} USD · ${C.usdBasis[r.usdBasis!]}`) },
    { key: 'criteria', value: (r) => r.criteria, text: (r) => n(r.criteria) },
    { key: 'deciding', value: (r) => r.deciding, text: (r) => n(r.deciding) },
    { key: 'sources', value: (r) => r.sources, text: (r) => n(r.sources) },
  ];

  return (
    <section id={C.sectionId} aria-labelledby={`${C.sectionId}-heading`} className="scroll-mt-24 mx-auto max-w-sr-wide px-[5.5%] pb-14 pt-4 md:pb-16">
      <p className="text-[13px] font-extrabold text-sr-gold-ink">{C.eyebrow}</p>
      <h2 id={`${C.sectionId}-heading`} className="mb-2 mt-1 text-2xl font-black leading-[1.3] text-sr-mulberry [text-wrap:balance] md:text-[32px]">
        {C.heading}
      </h2>
      <p className="mb-6 max-w-3xl text-[15px] leading-[1.9] text-sr-mulberry-ink">
        {C.intro(n(rows.length), n(new Set(rows.map((r) => r.country)).size))}
      </p>

      {/* ---- Which routes fit you? -------------------------------------------- */}
      <div className="relative mb-6 overflow-hidden rounded-sr-panel bg-sr-mulberry-deep p-5 text-white shadow-sr-card md:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full border-[18px] border-sr-saffron/10" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-black text-white md:text-xl">
              <Sparkles aria-hidden="true" className="h-5 w-5 text-sr-saffron" />
              {C.quiz.heading}
            </h3>
            <p className="mt-1 text-sm leading-[1.8] text-white/80">{C.quiz.sub}</p>
          </div>
          {fitOn && (
            <button type="button" onClick={() => setFit(NO_FIT)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-white/40 px-4 text-[13px] font-extrabold text-white hover:border-sr-saffron hover:text-sr-saffron ${focusGold}`}>
              <X aria-hidden="true" className="h-4 w-4" />
              {C.quiz.reset}
            </button>
          )}
        </div>

        <div className="relative mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <fieldset>
            <legend className="mb-2 text-[13px] font-extrabold text-sr-saffron-soft">{C.quiz.goal}</legend>
            <div className="flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <button key={g} type="button" aria-pressed={fit.goal === g} onClick={() => setFit((f) => ({ ...f, goal: g }))} className={quizChip(fit.goal === g)}>
                  {C.quiz.goals[g]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-[13px] font-extrabold text-sr-saffron-soft">{C.quiz.budget}</legend>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <button key={String(b)} type="button" aria-pressed={fit.budget === b} onClick={() => setFit((f) => ({ ...f, budget: b }))} className={quizChip(fit.budget === b)}>
                  {C.quiz.budgets[b]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-2 text-[13px] font-extrabold text-sr-saffron-soft">
              {C.quiz.passport}
              <select
                value={fit.passport}
                onChange={(e) => setFit((f) => ({ ...f, passport: e.target.value }))}
                className={`min-h-11 rounded-full border-[1.5px] border-white/30 bg-sr-mulberry-deep px-4 text-[13px] font-extrabold text-white ${focusGold}`}
              >
                <option value="other">{C.quiz.passportOther}</option>
                {passports.map((p) => (
                  <option key={p} value={p}>
                    {passportName(p, locale)}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-[13px] font-extrabold text-white">
              <input
                type="checkbox"
                checked={fit.openOnly}
                onChange={(e) => setFit((f) => ({ ...f, openOnly: e.target.checked }))}
                className={`h-5 w-5 accent-sr-saffron ${focusGold}`}
              />
              {C.quiz.openOnly}
            </label>
          </div>
          <p aria-live="polite" className="flex items-end text-base font-black text-white lg:justify-end">
            {fitOn &&
              (fitCount === 0 ? (
                <span className="text-sr-saffron-soft">{C.quiz.resultNone}</span>
              ) : (
                <span>
                  <span aria-hidden="true" className="font-sr-num text-[28px] leading-none text-sr-saffron">{C.digits(String(fitTicker))}</span>{' '}
                  <span className="sr-only">{C.quiz.result(n(fitCount), n(rows.length))}</span>
                  <span aria-hidden="true">{C.quiz.result('', n(rows.length)).trim()}</span>
                </span>
              ))}
          </p>
        </div>
      </div>

      {/* ---- Search and types --------------------------------------------------- */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative flex min-w-[16rem] flex-1 items-center md:max-w-sm">
          <span className="sr-only">{C.filters.search}</span>
          <Search aria-hidden="true" className="pointer-events-none absolute start-4 h-4 w-4 text-sr-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={C.filters.searchPlaceholder}
            className={`min-h-11 w-full rounded-full border-[1.5px] border-sr-line-light bg-white pe-4 ps-10 text-sm text-sr-mulberry-ink placeholder:text-sr-ink-muted ${focusNavy}`}
          />
        </label>
        <div role="group" aria-label={C.filters.types} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={types.length === 0} onClick={() => setTypes([])} className={chip(types.length === 0)}>
            {C.filters.allTypes}
          </button>
          {FAMILIES.map((f) => (
            <button key={f} type="button" aria-pressed={types.includes(f)} onClick={() => toggleType(f)} className={chip(types.includes(f))}>
              {C.families[f]}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="mb-4 text-[13px] font-bold text-sr-ink-muted">
        {shownCount === 0 ? C.filters.empty : C.filters.showing(n(shownCount), n(rows.length))}
        {(q || types.length > 0) && (
          <button type="button" onClick={() => (setQuery(''), setTypes([]))} className={`ms-3 rounded-sm font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
            {C.filters.clear}
          </button>
        )}
      </p>

      {/* ---- Compare tray ------------------------------------------------------ */}
      <div ref={trayRef} id={`${C.sectionId}-tray`} className="mb-6 scroll-mt-24 rounded-sr-panel border border-sr-line-light bg-white p-5 shadow-sr-card md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-black text-sr-mulberry">
            {C.tray.heading} <span className="text-[13px] font-bold text-sr-ink-muted">· {C.tray.hint(n(MAX_PICKS))}</span>
          </h3>
          {picked.length > 0 && (
            <button type="button" onClick={() => setPicks([])} className={`inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[13px] font-extrabold text-sr-gold-ink hover:underline ${focusNavy}`}>
              <X aria-hidden="true" className="h-4 w-4" />
              {C.tray.clear}
            </button>
          )}
        </div>
        {picked.length === 0 ? (
          <p className="text-sm leading-[1.8] text-sr-ink-muted">{C.tray.empty}</p>
        ) : (
          <>
            <ul className="mb-5 flex flex-wrap gap-2">
              {picked.map((r, i) => (
                <li key={r.key} className="motion-safe:animate-sr-panel">
                  <button
                    type="button"
                    onClick={() => togglePick(r.key)}
                    aria-label={C.tray.remove(r.name)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-sr-line-light bg-sr-mist px-3 text-[13px] font-extrabold text-sr-mulberry hover:border-sr-mulberry ${focusNavy}`}
                  >
                    <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${BAR_DOT[i]}`} />
                    <span className="max-w-[22ch] truncate">
                      {C.countries[r.country]} · {r.name}
                    </span>
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="grid gap-5 md:grid-cols-2">
              {metrics.map((m) => {
                const values = picked.map((r) => m.value(r));
                const max = Math.max(1, ...values.map((v) => v ?? 0));
                return (
                  <div key={m.key}>
                    <p className="mb-2 text-[13px] font-extrabold text-sr-mulberry">{C.tray.metrics[m.key]}</p>
                    <ul className="flex flex-col gap-2">
                      {picked.map((r, i) => {
                        const v = m.value(r);
                        const pct = v === null ? 0 : Math.max(3, (v / max) * 100);
                        return (
                          <li key={r.key} className="grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-3 text-[12px]">
                            <span className="flex items-center gap-1.5 truncate font-bold text-sr-ink-muted"><span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${BAR_DOT[i]}`} />{C.countries[r.country]}</span>
                            <span className="flex flex-col gap-1">
                              <span aria-hidden="true" className="block h-3 overflow-hidden rounded-full bg-sr-mist">
                                <span
                                  className={`block h-full rounded-full ${BAR_FILL[i]} transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none`}
                                  style={{ width: `${grown || reduced ? pct : 0}%`, transitionDelay: reduced ? '0ms' : `${i * 90}ms` }}
                                />
                              </span>
                              <span className="font-bold text-sr-mulberry-ink">{m.text(r)}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
            <dl className="mt-6 grid gap-4 border-t border-sr-line-light pt-5 text-[13px] leading-[1.8]">
              {(['processing', 'pr', 'agency'] as const).map((k) => (
                <div key={k} className="grid gap-2">
                  <dt className="font-extrabold text-sr-mulberry">{C.tray.textRows[k]}</dt>
                  <dd className={`grid gap-3 ${picked.length > 1 ? 'md:grid-cols-2' : ''} ${picked.length > 2 ? 'xl:grid-cols-3' : ''}`}>
                    {picked.map((r, i) => (
                      <p key={r.key} className="rounded-sr-row bg-sr-mist p-3 text-sr-mulberry-ink">
                        <span className="mb-1 flex items-center gap-2 text-[12px] font-black text-sr-mulberry">
                          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${BAR_DOT[i]}`} />
                          {C.countries[r.country]} · {r.name}
                        </span>
                        {k === 'processing' ? r.processing ?? C.table.noProcessing : k === 'pr' ? r.pr : r.agency}
                      </p>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>

      {/* ---- The table ---------------------------------------------------------- */}
      <p className="mb-3 text-xs font-bold text-sr-ink-muted 2xl:hidden" aria-hidden="true">
        {C.table.scroll}
      </p>
      <div
        role="region"
        aria-labelledby={`${C.sectionId}-heading`}
        tabIndex={0}
        className={`relative overflow-x-auto rounded-sr-panel border border-sr-line-light bg-white shadow-sr-card ${focusNavy}`}
      >
        <table className="w-full min-w-[1500px] border-collapse text-start text-[13px] leading-[1.7] text-sr-mulberry-ink">
          <caption className="sr-only">{C.table.caption}</caption>
          <thead>
            <tr className="bg-sr-mulberry text-white">
              <th scope="col" className="w-14 px-3 py-3 text-start align-bottom text-xs font-black">
                {C.table.cols.pick}
              </th>
              <SortHead k="route" label={C.table.cols.route} className="sticky start-0 z-[1] min-w-[10.5rem] bg-sr-mulberry md:min-w-[16rem]" />
              <SortHead k="type" label={C.table.cols.type} />
              <SortHead k="status" label={C.table.cols.status} />
              <SortHead k="money" label={C.table.cols.money} className="min-w-[13rem]" />
              <th scope="col" className="min-w-[15rem] px-3 py-3 text-start align-bottom text-xs font-black">
                {C.table.cols.processing}
              </th>
              <th scope="col" className="min-w-[15rem] px-3 py-3 text-start align-bottom text-xs font-black">
                {C.table.cols.pr}
              </th>
              <th scope="col" className="min-w-[11rem] px-3 py-3 text-start align-bottom text-xs font-black">
                {C.table.cols.family}
              </th>
              <SortHead k="criteria" label={C.table.cols.criteria} />
              <SortHead k="sources" label={C.table.cols.sources} className="min-w-[8rem]" />
            </tr>
          </thead>
          <tbody>
            {ordered.map((r) => {
              const isPicked = picks.includes(r.key);
              const fitsRow = fitOn && fits(r, fit);
              const dim = fitOn && !fitsRow;
              const full = !isPicked && picks.length >= MAX_PICKS;
              const first = r.money[0];
              // sr-parchment is #FFFFFF in the navy palette, so a fitting row gets a
              // saffron wash instead (layered on white so the sticky cell stays opaque).
              // Unmatched rows step back to mist rather than to a lower opacity, which
              // took body and muted text below 4.5:1.
              const rowBg = fitsRow
                ? 'bg-white bg-gradient-to-r from-sr-saffron/15 to-sr-saffron/15'
                : dim
                  ? 'bg-sr-mist'
                  : isPicked
                    ? 'bg-sr-blush-tint'
                    : 'bg-white';
              return (
                <tr
                  key={r.key}
                  id={`route-${r.key}`}
                  className={`border-t border-sr-line-light align-top transition-[background-color] duration-300 motion-reduce:transition-none ${visible(r) ? '' : 'hidden'} ${rowBg}`}
                >
                  <td className="px-3 py-3">
                    <label className="inline-flex h-11 w-11 cursor-pointer items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isPicked}
                        disabled={full}
                        onChange={(e) => pickFromRow(r.key, e.currentTarget)}
                        aria-label={C.table.pick(`${C.countries[r.country]}${locale === 'fa' ? '،' : ','} ${r.name}`)}
                        title={full ? C.tray.full(n(MAX_PICKS)) : undefined}
                        className={`peer sr-only`}
                      />
                      <span
                        aria-hidden="true"
                        className={`grid h-6 w-6 place-items-center rounded-md border-2 transition-[background-color,border-color,transform] duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sr-mulberry peer-disabled:cursor-not-allowed peer-disabled:opacity-35 ${
                          isPicked ? 'border-sr-mulberry bg-sr-mulberry text-white motion-safe:scale-110' : 'border-sr-control-edge bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-4 w-4" />
                      </span>
                    </label>
                  </td>
                  <th scope="row" className={`sticky start-0 z-[1] px-3 py-3 text-start font-normal ${rowBg}`}>
                    <span className="block text-[12px] font-extrabold text-sr-gold-ink">{C.countries[r.country]}</span>
                    {r.href ? (
                      <Link href={r.href} className={`rounded-sm font-black text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-[3px] ${focusNavy}`}>
                        {r.name}
                      </Link>
                    ) : (
                      <span className="font-black text-sr-mulberry">{r.name}</span>
                    )}
                    {(r.badges.length > 0 || fitsRow) && (
                      <span className="mt-2 flex flex-wrap items-center gap-1.5">
                        {fitsRow && (
                          <SrStamp small press={!reduced} className="me-1">
                            {C.quiz.fitsStamp}
                          </SrStamp>
                        )}
                        {fitsRow && <span className="sr-only">{C.quiz.fitsStamp}</span>}
                        {r.badges.map((b) => (
                          <span key={b} title={C.badges[b].title} className="inline-flex items-center gap-1 rounded-full border border-sr-parchment-edge bg-sr-parchment px-2 py-0.5 text-[11px] font-extrabold text-sr-gold-ink">
                            {BADGE_ICON[b]}
                            {C.badges[b].label}
                            <span className="sr-only">: {C.badges[b].title}</span>
                          </span>
                        ))}
                      </span>
                    )}
                    {r.blocked && (
                      <span className="mt-2 flex items-start gap-1 text-[11px] font-bold leading-[1.6] text-sr-danger">
                        <ShieldAlert aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {C.table.blocked(r.blocked.codes.map((c) => passportName(c, locale)).join(locale === 'fa' ? '، ' : ', '))}
                      </span>
                    )}
                    <span className="mt-1.5 block text-[11px] leading-[1.6] text-sr-ink-muted">
                      {C.table.agency}: {r.agency}
                    </span>
                  </th>
                  <td className="px-3 py-3 font-bold">{C.families[r.family]}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[12px] font-extrabold ${STATUS_PILL[r.status]}`}>{C.status[r.status]}</span>
                  </td>
                  <td className="px-3 py-3">
                    {first ? (
                      <>
                        <span className="block font-black text-sr-mulberry">
                          {money(first)} <span className="font-bold text-sr-ink-muted">· {C.basis[first.basis]}</span>
                        </span>
                        <span className="block text-[11px] leading-[1.6] text-sr-ink-muted">{first.label}</span>
                        {r.usd !== null && (
                          <span className="mt-1 block text-[11px] font-bold text-sr-gold-ink">
                            ≈ {n(r.usd)} USD · {C.usdBasis[r.usdBasis!]}
                          </span>
                        )}
                        {!r.verified && <span className="mt-1 block text-[11px] font-bold text-sr-danger">{C.table.unverified}</span>}
                      </>
                    ) : (
                      <span className="text-sr-ink-muted">{C.table.noMoney}</span>
                    )}
                  </td>
                  <td className="px-3 py-3">{r.processing ?? <span className="text-sr-ink-muted">{C.table.noProcessing}</span>}</td>
                  <td className="px-3 py-3">{r.pr}</td>
                  <td className="px-3 py-3">
                    {r.familyLines.length ? (
                      <ul className="m-0 flex list-none flex-col gap-1 p-0">
                        {r.familyLines.slice(0, 3).map((m) => (
                          <li key={`${m.label}-${m.amount}`}>
                            <span className="block text-[11px] leading-[1.6] text-sr-ink-muted">{m.label}</span>
                            <span className="font-bold">
                              {money(m)} · {C.basis[m.basis]}
                            </span>
                          </li>
                        ))}
                        {r.familyLines.length > 3 && <li className="text-[11px] font-bold text-sr-ink-muted">{C.table.moreLines(n(r.familyLines.length - 3))}</li>}
                      </ul>
                    ) : (
                      <span className="text-sr-ink-muted">{C.table.noFamily}</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-sr-num text-lg font-black text-sr-mulberry">{n(r.criteria)}</span>
                    <span className="block text-[11px] text-sr-ink-muted">{C.table.criteriaOf(n(r.deciding))}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="font-sr-num text-lg font-black text-sr-mulberry">{n(r.sources)}</span>
                    <span className="block text-[11px] text-sr-ink-muted">{C.table.checked(date(r.checked))}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* A floating link back to the tray once something is picked. */}
      {picked.length > 0 && !trayInView && (
        // A full-width fixed row centres the pill: a translate on the pill itself
        // would be overwritten by the fadeUp keyframes' end state (transform: none).
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 md:bottom-8">
          <a
            href={`#${C.sectionId}-tray`}
            className={`pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-mulberry px-5 text-sm font-black text-white shadow-sr-card motion-safe:animate-sr-panel ${focusGold}`}
          >
            <span className="flex -space-x-1 rtl:space-x-reverse">
              {picked.map((r, i) => (
                <span key={r.key} aria-hidden="true" className={`h-3 w-3 rounded-full border border-white ${BAR_DOT[i]}`} />
              ))}
            </span>
            {C.tray.heading} · {C.digits(String(picked.length))}/{C.digits(String(MAX_PICKS))}
          </a>
        </div>
      )}

      <p className="mt-5 max-w-3xl text-[12px] leading-[1.8] text-sr-ink-muted">{C.fxNote(date(FX_DATE))}</p>
    </section>
  );
}
