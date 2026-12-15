// ============================================================================
// Component: components/silk-road/resources/SrResourceCard.tsx
// One resource in the library grid (17) and in the related row (18), spec 17
// §5.1. Two actions, so the card is not one link: the title is the link to
// the resource's page (stretched over cover and body), the download sits
// above the stretch. A resource without a page links to its guide instead.
// Server component; title, summary and meta come from the guide's downloads.
// ============================================================================
import React from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import { focusNavy, stretched } from '@/components/silk-road/journal/ui';
import { resourceHref, type Resource } from '@/lib/silk-road/resources';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { resourcesLabels as L } from '@/content/fa/resources';
import SrResourceCover from './SrResourceCover';

export default function SrResourceCard({ resource: r, headingLevel = 'h3' }: { resource: Resource; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  const multi = r.files.length > 1;
  const download = multi ? L.downloadFa(r.primary.format) : L.download(r.primary.format, r.primary.size);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-sr-panel border border-sr-line-light bg-white transition-[border-color,box-shadow] duration-200 focus-within:border-sr-mulberry hover:border-sr-gold-dark hover:shadow-sr-card-hover">
      <SrResourceCover kind={r.kind} photo={r.photo} size="card" format={r.primary.format} />
      <div className="flex flex-1 flex-col gap-2 p-[18px]">
        <p className="flex items-center gap-2 text-[11.5px] font-extrabold text-sr-gold-ink">
          <Flag code={r.flag} className="h-3 w-[18px] rounded-[2px]" />
          <span>
            {r.destination} · {L.kinds[r.kind]}
          </span>
        </p>
        <H className="text-base font-black leading-[1.45] text-sr-mulberry">
          <Link href={resourceHref(r)} className={`${stretched} after:outline-sr-navy`}>
            <SrLatin text={r.title} />
          </Link>
        </H>
        <p className="line-clamp-3 text-[13px] leading-[1.7] text-sr-mulberry-ink">
          <SrLatin text={r.description} />
        </p>
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <span
            aria-hidden="true"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sr-mulberry px-4 text-[12.5px] font-extrabold text-white transition-colors group-hover:bg-sr-mulberry-deep"
          >
            {r.detail ? L.cardDetail : L.cardGuide(r.destination)}
            <ArrowLeft className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" aria-hidden="true" />
          </span>
          <a
            href={r.primary.href}
            download
            className={`relative z-[2] inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-sr-line-light bg-sr-blush-tint px-4 text-xs font-extrabold text-sr-mulberry transition-colors hover:border-sr-gold-dark active:translate-y-px ${focusNavy} [&:hover_svg]:motion-safe:translate-y-[3px] [&:focus-visible_svg]:motion-safe:translate-y-[3px]`}
          >
            <ArrowDown className="h-4 w-4 transition-transform duration-150" aria-hidden="true" />
            <SrLatin text={download} />
          </a>
          {multi && <p className="text-center text-[11.5px] font-bold text-sr-ink-muted">{L.versionsMore(fa(String(r.files.length - 1)))}</p>}
        </div>
      </div>
    </article>
  );
}
