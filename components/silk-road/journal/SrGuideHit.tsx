// ============================================================================
// Component: components/silk-road/journal/SrGuideHit.tsx
// One guide or tool found by a magazine search (spec 16 §5d): kind label,
// title, region and, for a paused or announced programme, its status stamp
// beside the title; at the inline end the small route mark (navy start →
// gold end) instead of an arrow: a guide is a road, an article a page.
// One link per row (SrTrackedLink; only the target path is reported, never
// the query).
// ============================================================================
import React from 'react';
import SrTrackedLink from '@/components/silk-road/SrTrackedLink';
import SrStamp, { type StampTone } from '@/components/silk-road/SrStamp';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import type { GuideHit } from '@/lib/silk-road/guide-index';
import { journalWords as w, focusNavy } from './ui';

const TONE: Record<string, StampTone> = { متوقف: 'paused', اعلام‌شده: 'changed', 'باز نیست': 'closed' };

export default function SrGuideHit({ hit }: { hit: GuideHit }) {
  return (
    <SrTrackedLink
      href={hit.href}
      area="page"
      label={hit.title}
      className={`group flex min-h-11 items-center justify-between gap-3 rounded-sr-row border border-sr-line-light bg-white px-4 py-2.5 transition-colors duration-150 hover:border-sr-gold-dark ${focusNavy}`}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[11.5px] font-extrabold text-sr-gold-ink">
          {hit.kind === 'tool' ? w.kindTool : w.kindGuide}
          {hit.region && <span className="text-sr-ink-muted"> · {hit.region}</span>}
        </span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-black leading-[1.6] text-sr-navy group-hover:text-sr-gold-ink">
          <SrLatin text={hit.title} />
          {hit.status && (
            <>
              <span className="sr-only">({hit.status})</span>
              <SrStamp small tone={TONE[hit.status] ?? 'plain'} press>
                {hit.status}
              </SrStamp>
            </>
          )}
        </span>
      </span>
      <svg aria-hidden="true" viewBox="0 0 40 10" className="h-2.5 w-10 shrink-0" focusable="false">
        <line x1="34" y1="5" x2="6" y2="5" strokeWidth="1.5" strokeDasharray="0.1 4.5" strokeLinecap="round" className="stroke-sr-gold" />
        <circle cx="36" cy="5" r="2.6" className="fill-sr-navy" />
        <circle cx="4" cy="5" r="2.6" className="fill-sr-gold" />
      </svg>
    </SrTrackedLink>
  );
}
