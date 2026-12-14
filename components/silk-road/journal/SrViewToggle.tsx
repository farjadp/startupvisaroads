'use client';
// ============================================================================
// Component: components/silk-road/journal/SrViewToggle.tsx
// Grid ↔ list (spec 10 §5d, 11). Two pressed buttons; a click sets
// data-view on the list (the HTML is the same in both views: CSS does the
// rest) and writes the functional cookie sr_journal_view so the next page
// renders the same view on the server. No URL, no navigation. Cards move
// from their old box to the new one (FLIP, transform only, 250 ms); under
// reduced motion the switch is instant. Hidden below 480px (list forced).
// ============================================================================
import React, { useState } from 'react';
import { journalWords as w, focusNavy } from './ui';

export type JournalView = 'grid' | 'list';
export const VIEW_COOKIE = 'sr_journal_view';

export default function SrViewToggle({ initial, targetId }: { initial: JournalView; targetId: string }) {
  const [view, setView] = useState<JournalView>(initial);

  const choose = (next: JournalView) => {
    if (next === view) return;
    const list = document.getElementById(targetId);
    setView(next);
    document.cookie = `${VIEW_COOKIE}=${next}; Path=/fa/blog; Max-Age=31536000; SameSite=Lax`;
    if (!list) return;
    const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-card]'));
    const before = cards.map((c) => c.getBoundingClientRect());
    list.dataset.view = next;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cards.forEach((c, i) => {
      const a = before[i];
      const b = c.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 250, easing: 'cubic-bezier(0.16,1,0.3,1)' });
    });
  };

  const btn = (v: JournalView, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => choose(v)}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-extrabold transition-colors duration-150 ${focusNavy} ${
        view === v ? 'bg-sr-navy text-white' : 'text-sr-navy hover:bg-sr-blush-tint'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div role="group" aria-label={w.viewLabel} className="inline-flex items-center gap-1 rounded-full border border-sr-line-light bg-white p-1 max-[479px]:hidden">
      {btn(
        'grid',
        w.viewGrid,
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-current">
          <rect x="1" y="1" width="6" height="6" rx="1.5" />
          <rect x="9" y="1" width="6" height="6" rx="1.5" />
          <rect x="1" y="9" width="6" height="6" rx="1.5" />
          <rect x="9" y="9" width="6" height="6" rx="1.5" />
        </svg>,
      )}
      {btn(
        'list',
        w.viewList,
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-current">
          <rect x="1" y="2" width="14" height="3" rx="1.5" />
          <rect x="1" y="6.5" width="14" height="3" rx="1.5" />
          <rect x="1" y="11" width="14" height="3" rx="1.5" />
        </svg>,
      )}
    </div>
  );
}
