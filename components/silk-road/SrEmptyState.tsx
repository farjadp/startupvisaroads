// ============================================================================
// Component: components/silk-road/SrEmptyState.tsx
// A no-results block with one way back (spec 01 §5‌ج; reused by 09, 10, 16).
// `art="route"`: the dotted route from the destination cards runs right to
// left and ends, instead of at a gold station, in a hollow circle with «?»
// that fades in (250 ms; whole at once under reduced motion). No hooks, so it
// renders inside a client parent that owns the action. An `href` action is a
// plain link instead (13: the reset is a crawlable page load).
// 16: `children` adds more ways out under the action (links, topic buttons),
// `tone="dashed"` is the archive's pale dashed block, and the title may carry
// markup (the echoed query in a <bdi>).
// ============================================================================
import React from 'react';
import Link from 'next/link';

const actionClass =
  'mt-1 inline-flex min-h-[46px] items-center rounded-full bg-sr-mulberry px-6 py-2.5 text-sm font-extrabold text-white transition-colors duration-150 hover:bg-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';

export default function SrEmptyState({
  title,
  body,
  action,
  art,
  headingLevel = 3,
  tone = 'card',
  children,
}: {
  title: React.ReactNode;
  body: string;
  action: { label: string; onClick: () => void } | { label: string; href: string };
  art?: 'route';
  headingLevel?: 2 | 3;
  tone?: 'card' | 'dashed';
  children?: React.ReactNode;
}) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const surface = tone === 'dashed' ? 'border-dashed bg-sr-blush-tint px-6 py-[38px]' : 'bg-white px-5 py-8 shadow-sr-card md:px-6 md:py-12';
  return (
    <div className={`flex flex-col items-center gap-[14px] rounded-sr-panel border border-sr-line-light text-center ${surface}`}>
      {art === 'route' && (
        <div aria-hidden="true" className="relative mb-1 h-12 w-48">
          <svg viewBox="0 0 192 48" className="absolute inset-0 h-full w-full" focusable="false">
            <path d="M 180 36 Q 120 4, 44 24" fill="none" strokeWidth="2.2" strokeDasharray="0.1 8" strokeLinecap="round" className="stroke-sr-saffron" />
            <circle cx="180" cy="36" r="4" className="fill-sr-mulberry" />
          </svg>
          <span className="absolute left-[22.9%] top-1/2 -translate-x-1/2 -translate-y-1/2">
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-dashed border-sr-gold-dark bg-white font-sr-num text-sm font-extrabold text-sr-mulberry motion-safe:animate-sr-fade motion-safe:[animation-duration:250ms] motion-safe:[animation-delay:150ms]">
              ?
            </span>
          </span>
        </div>
      )}
      <H className="text-[22px] font-black leading-[1.5] text-sr-mulberry">{title}</H>
      <p className="max-w-[46ch] text-sm leading-[1.85] text-sr-ink-muted">{body}</p>
      {'href' in action ? (
        <Link href={action.href} className={actionClass}>
          {action.label}
        </Link>
      ) : (
        <button type="button" onClick={action.onClick} className={actionClass}>
          {action.label}
        </button>
      )}
      {children}
    </div>
  );
}
