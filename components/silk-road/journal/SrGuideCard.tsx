// ============================================================================
// Component: components/silk-road/journal/SrGuideCard.tsx
// A destination guide in the magazine's sidebar (spec 09 §5e, 11 §5f): the
// atlas photo (licensed, public/fa/img/<key>.webp, its Persian alt), the
// guide's link text (lib/silk-road/atlas.ts) and «راهنمای کامل ←», plus the
// header's own status tag when there is one. The whole card is one link.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import type { AtlasEntry } from '@/lib/silk-road/atlas';
import SrTrackedLink from '@/components/silk-road/SrTrackedLink';
import { journalWords as w } from './ui';

export default function SrGuideCard({ entry }: { entry: AtlasEntry }) {
  return (
    <SrTrackedLink
      href={entry.href}
      area="page"
      label={entry.linkText}
      className="group grid min-h-[96px] grid-cols-[84px_minmax(0,1fr)] items-center gap-3.5 rounded-sr-card border border-sr-line-light bg-white p-2.5 transition-colors duration-150 hover:border-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-navy"
    >
      <span className="block h-[76px] overflow-hidden rounded-[10px] bg-sr-blush">
        {entry.image && (
          <Image src={`/fa/img/${entry.image}.webp`} alt={entry.imageAlt ?? ''} width={168} height={152} sizes="84px" loading="lazy" className="h-full w-full object-cover" />
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-[14.5px] font-black leading-[1.55] text-sr-navy">{entry.linkText}</span>
        {entry.status && <span className="self-start rounded-full bg-sr-blush-tint px-2 py-0.5 text-[11.5px] font-extrabold text-sr-gold-ink">{entry.status}</span>}
        <span className="text-[12.5px] font-extrabold text-sr-gold-ink">
          {w.guideSub} <span aria-hidden="true" className="inline-block transition-transform duration-150 motion-safe:group-hover:-translate-x-1">←</span>
        </span>
      </span>
    </SrTrackedLink>
  );
}
