'use client';
// ============================================================================
// Component: components/silk-road/faq/SrFaqBrowser.tsx
// /fa/faq in v2 (spec 23 §5): the navigator (search, category chips, count,
// clear) and the list of 45 questions as native <details name="fa-faq">, so
// one is open at a time across all eight groups and every answer is in the
// server HTML. Spec 23 sketches the list as a server component with two small
// islands; it is one client component here because the filter, the one-open
// rule and deep links share state. Its server render is the same full list.
//   Filter: token AND match over question + answer + group heading
//   (lib/silk-road/faq-hub); hidden rows keep their numbers.
//   Deep link: #<id> opens and focuses that question, clearing a hiding filter;
//   #faq and #faq-1…8 stay live anchors.
//   No JS: rows open natively; the search and chips render disabled.
// ============================================================================
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Link2, Search, X } from 'lucide-react';
import { Link } from '@/navigation';
import { trackFaq } from '@/lib/analytics';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { matches, type HubGroup } from '@/lib/silk-road/faq-hub';
import { faqV2Labels as L } from '@/content/fa/faq-v2';
import SrLatin from '../guide/SrLatin';
import SrEmptyState from '../SrEmptyState';
import { textLink } from '../buttons';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';

function CopyLink({ id, base }: { id: string; base: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const url = `${base}#${id}`;
  useEffect(() => {
    if (state !== 'copied') return;
    const t = window.setTimeout(() => setState('idle'), 2000);
    return () => window.clearTimeout(t);
  }, [state]);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setState('copied');
            trackFaq('faq_copy_link', { id });
          } catch {
            setState('failed');
          }
        }}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink hover:text-sr-mulberry ${FOCUS}`}
      >
        {state === 'copied' ? <Check aria-hidden="true" className="h-4 w-4 motion-safe:animate-sr-fade" /> : <Link2 aria-hidden="true" className="h-4 w-4" />}
        {state === 'copied' ? L.copied : L.copyLink}
      </button>
      {state === 'failed' && (
        <label className="inline-flex items-center gap-2 text-[12.5px] font-bold text-sr-ink-muted">
          {L.copyFailed}
          <input readOnly dir="ltr" value={url} onFocus={(e) => e.currentTarget.select()} autoFocus className="min-h-11 w-56 rounded-sr-row border border-sr-control-edge bg-white px-2 text-xs text-sr-mulberry-ink" />
        </label>
      )}
      <span role="status" className="sr-only">
        {state === 'copied' ? L.copied : ''}
      </span>
    </span>
  );
}

export default function SrFaqBrowser({ groups, telegram, base }: { groups: HubGroup[]; telegram: string; base: string }) {
  const all = useMemo(() => groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.key }))), [groups]);
  const total = all.length;
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [openId, setOpenId] = useState<string | null>(all[0]?.id ?? null);
  const [flash, setFlash] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [announce, setAnnounce] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const summaries = useRef<Record<string, HTMLElement | null>>({});

  const visible = useMemo(() => new Set(all.filter((i) => (cat === 'all' || i.group === cat) && matches(i.search, query)).map((i) => i.id)), [all, cat, query]);
  const filtered = query.trim() !== '' || cat !== 'all';
  const countText = filtered ? L.countOf(fa(String(visible.size)), fa(String(total))) : L.count(fa(String(total)));

  // A filter that hides the open answer closes it and opens the first visible one.
  const lastFilter = useRef('');
  useEffect(() => {
    const key = `${cat}|${query.trim()}`;
    if (key === lastFilter.current) return;
    lastFilter.current = key;
    if (openId && visible.has(openId)) return;
    setOpenId(all.find((i) => visible.has(i.id))?.id ?? null);
  }, [cat, query, visible, openId, all]);

  // The deep-link bar shows for 2 s, then goes (spec 23 §8; no fade needed under reduced motion).
  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 2000);
    return () => window.clearTimeout(t);
  }, [flash]);

  // The status line speaks 500 ms after typing stops; never on load.
  useEffect(() => {
    if (!filtered) return setAnnounce('');
    const t = window.setTimeout(() => setAnnounce(countText), 500);
    return () => window.clearTimeout(t);
  }, [countText, filtered]);

  // Search analytics: result count only, 1 s after typing stops.
  useEffect(() => {
    if (!query.trim()) return;
    const t = window.setTimeout(() => trackFaq('faq_search', { results: visible.size }), 1000);
    return () => window.clearTimeout(t);
  }, [query, visible.size]);

  const goToHash = useCallback(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const item = all.find((i) => i.id === id);
    if (!item) return;
    setQuery('');
    setCat('all');
    lastFilter.current = 'all|';
    setOpenId(id);
    setFlash(id);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      el?.scrollIntoView({ block: 'start' });
      summaries.current[id]?.focus({ preventScroll: true });
    });
  }, [all]);

  useEffect(() => {
    setReady(true);
    goToHash();
    window.addEventListener('hashchange', goToHash);
    const before = () => setPrinting(true);
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('hashchange', goToHash);
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, [goToHash]);

  const clear = () => {
    setQuery('');
    setCat('all');
    inputRef.current?.focus();
  };

  return (
    <>
      <div role="search" aria-label={L.navLabel} className="flex flex-col gap-3.5 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint px-[22px] py-5 print:hidden">
        <label htmlFor="fq-search" className="text-[13.5px] font-extrabold text-sr-navy">
          {L.searchLabel}
        </label>
        <div className="relative">
          <input
            ref={inputRef}
            id="fq-search"
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            disabled={!ready}
            value={query}
            placeholder={L.placeholder}
            onChange={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
              if (e.key === 'Escape' && query) {
                e.preventDefault();
                setQuery('');
              }
            }}
            className={`min-h-[46px] w-full rounded-sr-row border-[1.5px] border-sr-control-edge bg-white pe-11 ps-4 text-[14.5px] text-sr-mulberry-ink placeholder:text-sr-ink-muted disabled:opacity-70 ${FOCUS}`}
          />
          <Search aria-hidden="true" className="pointer-events-none absolute end-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-sr-ink-muted" />
        </div>
        <noscript>
          <p className="text-[13px] font-bold text-sr-ink-muted">{L.noscript}</p>
        </noscript>
        <fieldset disabled={!ready} className="min-w-0">
          <legend className="sr-only">{L.chipsLegend}</legend>
          <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] md:flex-wrap md:overflow-visible">
            {[{ key: 'all', short: L.all, n: total }, ...groups.map((g) => ({ key: g.key, short: g.short, n: g.items.length }))].map((c) => (
              <label
                key={c.key}
                className={`relative inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-extrabold transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry motion-reduce:transition-none ${
                  cat === c.key ? 'border-sr-navy bg-sr-navy text-white' : 'border-sr-control-edge bg-white text-sr-mulberry hover:border-sr-gold-dark'
                }`}
              >
                <input type="radio" name="fq-cat" value={c.key} checked={cat === c.key} onChange={() => setCat(c.key)} className="sr-only" />
                <SrLatin text={c.short} />
                {c.key !== 'all' && <span className={cat === c.key ? 'text-sr-saffron-soft' : 'text-sr-gold-ink'}>{fa(String(c.n))}</span>}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p id="fq-count" className="text-[13px] font-extrabold text-sr-gold-ink">
            {countText}
          </p>
          {filtered && (
            <button type="button" onClick={clear} className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-sr-control-edge bg-white px-3 text-[12.5px] font-extrabold text-sr-mulberry hover:border-sr-gold-dark ${FOCUS}`}>
              <X aria-hidden="true" className="h-3.5 w-3.5" />
              {L.clear}
            </button>
          )}
        </div>
        <p role="status" className="sr-only">
          {announce}
        </p>
      </div>

      <section id="faq" aria-labelledby="faq-h" className="mt-7 scroll-mt-28">
        <h2 id="faq-h" className="sr-only">
          {L.listHeading}
        </h2>
        {visible.size === 0 && (
          <div className="motion-safe:animate-sr-fade">
            <SrEmptyState title={L.emptyTitle} body={L.emptyBody} action={{ label: L.clear, onClick: clear }} art="route" tone="dashed">
              <a href={telegram} target="_blank" rel="noopener noreferrer" className={`${textLink} text-[14px]`}>
                {L.emptyTelegram}
                <span className="sr-only">{L.newTab}</span>
              </a>
            </SrEmptyState>
          </div>
        )}
        {groups.map((g, gi) => {
          const shown = g.items.some((i) => visible.has(i.id));
          return (
            <div key={g.key} id={g.anchor} hidden={!shown} className={`scroll-mt-28 ${gi > 0 ? 'mt-10' : ''}`}>
              <h3 className="mb-3 text-lg font-black text-sr-mulberry md:text-xl">
                <SrLatin text={g.heading} />
              </h3>
              <div className="border-t-2 border-sr-navy">
                {g.items.map((it) => {
                  const isOpen = printing || openId === it.id;
                  return (
                    <details
                      key={it.id}
                      id={it.id}
                      name={printing ? undefined : 'fa-faq'}
                      data-faq=""
                      open={isOpen}
                      hidden={!visible.has(it.id)}
                      onToggle={(e) => {
                        if (printing) return;
                        const now = e.currentTarget.open;
                        if (now && openId !== it.id) {
                          setOpenId(it.id);
                          trackFaq('faq_open', { id: it.id });
                        }
                        if (!now && openId === it.id) setOpenId(null);
                      }}
                      className="group/row relative scroll-mt-28 border-b border-sr-navy/25 open:bg-sr-blush-tint"
                    >
                      {flash === it.id && <span aria-hidden="true" className="absolute inset-y-0 start-0 w-[3px] bg-sr-saffron" />}
                      <summary
                        ref={(el) => {
                          summaries.current[it.id] = el;
                        }}
                        className="flex min-h-[58px] cursor-pointer list-none items-start gap-4 px-3.5 py-[18px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sr-mulberry [&::-webkit-details-marker]:hidden"
                      >
                        <span aria-hidden="true" className="min-w-6 pt-0.5 text-sm font-black tabular-nums text-sr-gold-ink">
                          {fa(String(it.n).padStart(2, '0'))}
                        </span>
                        <span className="flex-1 text-[16.5px] font-extrabold leading-[1.55] text-sr-mulberry transition-colors group-hover/row:text-sr-gold-ink">
                          <SrLatin text={it.q} />
                        </span>
                        {cat === 'all' && query.trim() !== '' && (
                          <span className="mt-0.5 hidden shrink-0 rounded-full bg-sr-blush px-2.5 py-0.5 text-xs font-extrabold text-sr-navy sm:inline">
                            <SrLatin text={g.short} />
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sr-line-light text-sm font-black text-sr-gold-ink transition-transform duration-[250ms] group-open/row:rotate-45 group-open/row:border-sr-navy group-open/row:bg-sr-navy group-open/row:text-sr-saffron motion-reduce:transition-none print:hidden"
                        >
                          +
                        </span>
                      </summary>
                      <div className="max-w-[62ch] pb-5 pe-3 ps-9 md:pe-[18px] md:ps-[50px] motion-safe:animate-sr-panel">
                        <p className="text-[14.5px] leading-[1.85] text-sr-ink">
                          <SrLatin text={it.a} />
                        </p>
                        <div className="mt-1 flex flex-col gap-x-5 sm:flex-row sm:flex-wrap print:hidden">
                          {it.guide && (
                            <Link href={it.guide.href} className={`${textLink} text-[13.5px]`}>
                              {L.fullAnswer(it.guide.label)}
                              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                            </Link>
                          )}
                          {it.pricing && (
                            <Link href={it.pricing.href} className={`${textLink} text-[13.5px]`}>
                              {it.pricing.label}
                              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                            </Link>
                          )}
                          <CopyLink id={it.id} base={base} />
                        </div>
                      </div>
                    </details>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
