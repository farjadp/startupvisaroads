'use client';
// ============================================================================
// Component: components/silk-road/journal/SrArticleToc.tsx
// The article's contents (spec 12 §5b). The list is plain <a href="#id">
// links in the server HTML (works without JS); this island adds the
// scroll-spy (aria-current="location" on the section being read) and, below
// lg, closes the <details> after a choice. Click is native fragment
// navigation; headings land clear of the header via scroll-padding.
// Two renders share one id set: `rail` (lg, sticky) and `fold` (< lg).
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import type { TocItem } from '@/lib/silk-road/article-body';
import { journalWordsFor, journalDigits, type JournalLocale } from './ui';
import { readFraction, readPercentLabel } from '@/lib/silk-road/journal';
/** Same id as SrArticle's ARTICLE_BODY_ID (the body the progress measures). */
const ARTICLE_BODY_ID = 'article-body';

const linkCls = (on: boolean) =>
  `relative block min-h-[44px] rounded-[10px] py-2 pe-2 ps-4 text-[13.5px] font-bold leading-[1.7] transition-colors duration-150 line-clamp-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-navy ${
    on ? 'bg-white text-sr-navy before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-sr-saffron' : 'text-sr-ink-muted hover:bg-white hover:text-sr-navy'
  }`;

function useActive(items: TocItem[]) {
  const [active, setActive] = useState<string>(items[0]?.id ?? '');
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e));
    if (!els.length) return;
    const pick = () => {
      // The last heading above the 104px line is the section being read.
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= 112) current = el.id;
      setActive(current);
    };
    const io = new IntersectionObserver(pick, { rootMargin: '-104px 0px -60% 0px' });
    els.forEach((el) => io.observe(el));
    window.addEventListener('scroll', pick, { passive: true });
    pick();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', pick);
    };
  }, [items]);
  return active;
}

export default function SrArticleToc({ items, mode, locale = 'fa' }: { items: TocItem[]; mode: 'rail' | 'fold'; locale?: JournalLocale }) {
  const w = journalWordsFor(locale);
  const active = useActive(items);
  const list = useRef<HTMLOListElement>(null);
  const fold = useRef<HTMLDetailsElement>(null);

  // Keep the current entry in view inside the list's own scroll area, never scrolling the page.
  useEffect(() => {
    if (mode !== 'rail' || !list.current) return;
    const a = list.current.querySelector<HTMLElement>('[aria-current]');
    if (!a) return;
    const l = list.current;
    if (a.offsetTop < l.scrollTop || a.offsetTop + a.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = a.offsetTop - 8;
  }, [active, mode]);

  const ol = (
    <ol ref={list} className={`relative flex flex-col gap-0.5 p-1 ${mode === 'rail' ? 'max-h-[calc(100dvh-440px)] min-h-[120px] overflow-y-auto overscroll-contain [scrollbar-width:thin]' : 'mt-2'}`}>
      {items.map((i) => (
        <li key={i.id}>
          <a
            href={`#${i.id}`}
            aria-current={active === i.id ? 'location' : undefined}
            className={linkCls(active === i.id)}
            onClick={() => {
              if (fold.current) fold.current.open = false;
            }}
          >
            {i.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (mode === 'rail')
    return (
      <div className="relative">
        <RailProgress locale={locale} />
        {ol}
      </div>
    );

  if (mode === 'fold')
    return (
      <details ref={fold} className="group rounded-sr-strip border border-sr-line-light bg-sr-blush-tint px-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[14.5px] font-black text-sr-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-navy [&::-webkit-details-marker]:hidden">
          <span>
            {w.toc} · {w.tocSections(journalDigits(locale)(items.length))}
          </span>
          <span aria-hidden="true" className="text-lg transition-transform duration-150 group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="pb-3">{ol}</div>
      </details>
    );

  return ol;
}

/** Stitch's gold progress line and «٪» read indicator on the rail: visual only (aria-hidden), never announced. */
function RailProgress({ locale }: { locale: JournalLocale }) {
  const fill = useRef<HTMLSpanElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const body = document.getElementById(ARTICLE_BODY_ID);
    if (!body) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = body.getBoundingClientRect();
      const f = readFraction(r.top, r.height, window.innerHeight);
      // DOM writes, not state: no re-render per scroll frame and no inline style in the server HTML.
      fill.current?.animate([{ transform: `scaleX(${f.toFixed(4)})` }], { duration: 0, fill: 'forwards' });
      if (pct.current) pct.current.textContent = readPercentLabel(f, locale);
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(frame);
    };
  }, [locale]);
  return (
    <div aria-hidden="true" className="mb-2 flex items-center gap-3 px-1">
      <span className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-sr-line-light">
        <span ref={fill} className={`absolute inset-0 ${locale === 'en' ? 'origin-left' : 'origin-right'} scale-x-0 rounded-full bg-sr-saffron`} />
      </span>
      <span ref={pct} className="min-w-[3ch] text-end font-sr-num text-xs font-extrabold tabular-nums text-sr-gold-ink">
        {readPercentLabel(0, locale)}
      </span>
    </div>
  );
}
