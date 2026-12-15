'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrToolTabs.tsx
// /fa/which-path (v2): the atlas, the comparison table and the threshold
// checker used to stack into ~3,000px of scrolling (Farjad, 15 Dec 2026).
// They now share one block with three tabs; only the chosen panel shows.
// Every panel stays in the HTML (hidden, not unmounted), so the headings,
// links and anchors crawlers and old links rely on (#atlas-heading,
// #compare-heading, #calc-heading) still exist; a hash that points into a
// hidden panel opens that panel first.
// ============================================================================
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type ToolTab = { id: string; label: string; hint: string; icon: React.ReactNode; panel: React.ReactNode };

export default function SrToolTabs({ tabs }: { tabs: ToolTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? '');
  const reduced = useReducedMotion();
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const btns = useRef<Record<string, HTMLButtonElement | null>>({});

  const openFromHash = useCallback(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const owner = tabs.find((t) => refs.current[t.id]?.querySelector(`#${CSS.escape(id)}`));
    if (!owner) return;
    setActive(owner.id);
    // Let the panel un-hide before scrolling to the target.
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  }, [tabs]);

  useEffect(() => {
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [openFromHash]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    // RTL: ArrowLeft moves forward.
    const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    setActive(next.id);
    btns.current[next.id]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="ابزارهای مقایسه" className="grid grid-cols-3 gap-1.5 rounded-sr-card bg-sr-blush-tint p-1.5 sm:gap-2">
        {tabs.map((t, i) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              ref={(el) => { btns.current[t.id] = el; }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(t.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[10px] px-2 py-2.5 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron sm:flex-row sm:gap-2.5 sm:text-start ${on ? 'text-sr-parchment' : 'text-sr-mulberry hover:bg-white/70'}`}
            >
              {on && (
                <motion.span
                  layoutId="sr-tool-tab"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[10px] bg-sr-mulberry"
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
              <span aria-hidden="true" className={`relative grid size-8 shrink-0 place-items-center rounded-full ${on ? 'bg-sr-saffron text-sr-mulberry-deep' : 'bg-white text-sr-gold-ink'}`}>
                {t.icon}
              </span>
              <span className="relative">
                <span className="block text-[13.5px] font-black leading-6 sm:text-[15px]">{t.label}</span>
                <span className={`hidden text-[12px] leading-5 sm:block ${on ? 'text-white/75' : 'text-sr-ink-muted'}`}>{t.hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      {tabs.map((t) => (
        <div
          key={t.id}
          ref={(el) => { refs.current[t.id] = el; }}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={t.id !== active}
          tabIndex={0}
          className="focus:outline-none"
        >
          {/* Same element whether shown or not, so a panel keeps its state (the checker's answers) across tab switches. */}
          <motion.div
            initial={false}
            animate={t.id === active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={reduced ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {t.panel}
          </motion.div>
        </div>
      ))}
    </div>
  );
}
