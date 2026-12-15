'use client';
// ============================================================================
// Component: components/silk-road/journal/SrScopeSwitch.tsx
// «همه / مقاله‌ها / راهنماها و ابزارها» on the search results (spec 16 §5c).
// Buttons with aria-pressed, not a tablist: both blocks are visible by
// default and the control only filters the page (no URL change, no request).
//   SrScopeProvider  holds the scope for the page;
//   SrScopeSwitch    the pill group in the controls bar (the navy pill slides
//                    between buttons, motion layoutId; colour swap only under
//                    reduced motion);
//   SrScopeRows      the rail's count rows, which press the same scope;
//   SrScopeBlock     a results block, `hidden` when the scope leaves it out.
// Before hydration (and with JS off) the switch is in-page links (#guides,
// #results) and both blocks show. A zero count disables its button; «همه»
// never is. After a press the polite region says «‹n› نتیجه».
// ============================================================================
import React, { createContext, useContext, useEffect, useState } from 'react';
import { LayoutGroup, motion, MotionConfig } from 'motion/react';
import { toPersianDigits } from '@/lib/fa/format';
import { journalWords as w, focusNavy } from './ui';

export type Scope = 'all' | 'articles' | 'guides';
export type ScopeCounts = { articles: number; guides: number };

type Ctx = { scope: Scope; press: (s: Scope) => void; counts: ScopeCounts; said: string; hydrated: boolean };
const ScopeContext = createContext<Ctx | null>(null);

const useScope = () => {
  const c = useContext(ScopeContext);
  if (!c) throw new Error('SrScope*: wrap the results in SrScopeProvider');
  return c;
};

const countOf = (s: Scope, c: ScopeCounts) => (s === 'all' ? c.articles + c.guides : s === 'articles' ? c.articles : c.guides);
const labelOf = (s: Scope) => (s === 'all' ? w.scopeAll : s === 'articles' ? w.scopeArticles : w.scopeGuides);
const SCOPES: Scope[] = ['all', 'articles', 'guides'];
const TARGET: Record<Scope, string> = { all: '#results', articles: '#results', guides: '#guides' };

export function SrScopeProvider({ counts, children }: { counts: ScopeCounts; children: React.ReactNode }) {
  const [scope, setScope] = useState<Scope>('all');
  const [said, setSaid] = useState('');
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const press = (s: Scope) => {
    if (s !== 'all' && countOf(s, counts) === 0) return;
    setScope(s);
    setSaid(w.scopeSaid(toPersianDigits(countOf(s, counts))));
  };
  return (
    <ScopeContext.Provider value={{ scope, press, counts, said, hydrated }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ScopeContext.Provider>
  );
}

const pill = `relative inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-[15px] text-[13px] font-extrabold transition-colors duration-150 md:min-h-[38px] ${focusNavy}`;

export function SrScopeSwitch() {
  const { scope, press, counts, said, hydrated } = useScope();
  return (
    <div className="min-w-0 max-md:w-full">
      <div
        role="group"
        aria-label={w.scopeLabel}
        className="flex gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] max-sm:[mask-image:linear-gradient(to_left,black_85%,transparent)]"
      >
        <LayoutGroup id="sr-scope">
          {SCOPES.map((s) => {
            const n = countOf(s, counts);
            const label = (
              <>
                <span className="relative">{labelOf(s)}</span>
                <span className="relative font-sr-num">{toPersianDigits(n)}</span>
              </>
            );
            if (!hydrated)
              return (
                <a key={s} href={TARGET[s]} className={`${pill} border-sr-line-light bg-sr-blush-tint text-sr-navy`}>
                  {label}
                </a>
              );
            const on = scope === s;
            const off = s !== 'all' && n === 0;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                disabled={off}
                onClick={() => press(s)}
                className={`${pill} ${
                  on ? 'border-sr-navy text-white' : off ? 'border-sr-line-light bg-sr-blush-tint text-sr-ink-muted' : 'border-sr-line-light bg-sr-blush-tint text-sr-navy hover:border-sr-gold-dark'
                }`}
              >
                {on && <motion.span layoutId="sr-scope-pill" aria-hidden="true" className="absolute inset-0 rounded-full bg-sr-navy" transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} />}
                {label}
              </button>
            );
          })}
        </LayoutGroup>
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}

/** The rail's count rows: the same three scopes as full-width rows (label · count). */
export function SrScopeRows() {
  const { scope, press, counts, hydrated } = useScope();
  return (
    <ul className="flex flex-col gap-2">
      {SCOPES.map((s) => {
        const n = countOf(s, counts);
        const off = s !== 'all' && n === 0;
        const row = `flex min-h-11 w-full items-center justify-between rounded-lg border bg-white px-3 py-2 text-[13px] font-extrabold transition-colors duration-150 ${focusNavy}`;
        const inner = (
          <>
            <span>{labelOf(s)}</span>
            <span className={`font-sr-num ${off ? '' : 'text-sr-gold-ink'}`}>{toPersianDigits(n)}</span>
          </>
        );
        return (
          <li key={s}>
            {hydrated ? (
              <button
                type="button"
                aria-pressed={scope === s}
                disabled={off}
                onClick={() => {
                  press(s);
                  document.getElementById(s === 'guides' ? 'guides' : 'results')?.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                    block: 'start',
                  });
                }}
                className={`${row} ${scope === s ? 'border-sr-navy text-sr-navy' : off ? 'border-sr-line-light text-sr-ink-muted' : 'border-sr-line-light text-sr-navy hover:border-sr-gold-dark'}`}
              >
                {inner}
              </button>
            ) : (
              <a href={TARGET[s]} className={`${row} border-sr-line-light text-sr-navy`}>
                {inner}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** A results block; hidden (not removed) when the scope leaves it out, so the server HTML keeps every link. */
export function SrScopeBlock({ kind, children, className = '' }: { kind: 'articles' | 'guides'; children: React.ReactNode; className?: string }) {
  const { scope } = useScope();
  const shown = scope === 'all' || scope === kind;
  return (
    <div hidden={!shown} className={`${className} ${shown && scope !== 'all' ? 'motion-safe:animate-sr-fade motion-safe:[animation-duration:250ms]' : ''}`}>
      {children}
    </div>
  );
}
