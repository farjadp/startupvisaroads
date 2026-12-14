// ============================================================================
// Component: components/silk-road/SrDesk.tsx
// The two-pane spread of templates 07 and 08 (Stitch .wp-desk / .bk-desk):
// one bordered card, radius 22, the desk shadow, a white working pane and a
// navy (or photo) side pane. The working pane comes first in the DOM, so it
// sits on the right in RTL. `quiz` = 1.04 / .96 (07), `booking` = 1.32 / .68
// (08). Below lg it is one column; `asideFirst` puts the side pane on top
// (07's progress strip), otherwise it follows (08's panel).
// `layout="stacked"` (07 Readiness frame, 14 Dec 2026): one 860px column at
// every width, the side pane under the working pane as a strip.
// ============================================================================
import React from 'react';

const COLS = {
  quiz: 'lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]',
  booking: 'lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.68fr)]',
} as const;

export default function SrDesk({
  ratio,
  main,
  aside,
  asideLabel,
  asideFirst = false,
  layout = 'split',
  className = '',
}: {
  ratio: keyof typeof COLS;
  main: React.ReactNode;
  aside: React.ReactNode;
  /** Accessible name of the side pane (<aside>). */
  asideLabel: string;
  asideFirst?: boolean;
  /** split = two panes at lg (default); stacked = one column, aside last, max-w-sr-quiz. */
  layout?: 'split' | 'stacked';
  className?: string;
}) {
  const stacked = layout === 'stacked';
  return (
    <div className={`mx-auto grid grid-cols-1 overflow-hidden rounded-sr-spread border border-sr-line-light bg-white shadow-sr-desk ${stacked ? 'max-w-sr-quiz' : `max-w-sr-desk ${COLS[ratio]}`} ${className}`}>
      <div className="min-w-0">{main}</div>
      <aside aria-label={asideLabel} className={`relative min-w-0 ${asideFirst && !stacked ? 'order-first lg:order-none' : ''}`}>
        {aside}
      </aside>
    </div>
  );
}
