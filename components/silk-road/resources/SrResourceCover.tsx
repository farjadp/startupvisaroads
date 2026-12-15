// ============================================================================
// Component: components/silk-road/resources/SrResourceCover.tsx
// A resource's cover (spec 17 §11.1, 18 §11.1): a code-drawn sheet of paper
// laid over the source guide's own photograph. One drawing per kind —
// checklist (tick rows), report (title bar, lines, a small bar block),
// slides (two stacked 16:9 frames, the back one turned). No document
// imagery, no infographic, no words: decorative, aria-hidden.
// Tick boxes sit at the right edge, as Persian checklists do.
// The card size lifts the sheet on card hover; the hero size is a navy card
// whose sheet settles once on load. Both are still under reduced motion.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import type { ResourceKind } from '@/lib/silk-road/resources';

function Sheet({ kind }: { kind: ResourceKind }) {
  if (kind === 'slides')
    return (
      <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true" focusable="false">
        <g className="origin-center -rotate-3">
          <rect x="34" y="22" width="212" height="120" rx="12" className="fill-sr-blush stroke-sr-saffron" strokeWidth="1.5" />
        </g>
        <rect x="34" y="62" width="212" height="120" rx="12" className="fill-white stroke-sr-saffron" strokeWidth="1.5" />
        <rect x="54" y="80" width="120" height="12" rx="6" className="fill-sr-mulberry" />
        <rect x="54" y="102" width="86" height="8" rx="4" className="fill-sr-line-light" />
        <rect x="54" y="128" width="40" height="34" rx="6" className="fill-sr-blush stroke-sr-gold-dark" strokeWidth="1.5" />
        <rect x="102" y="128" width="40" height="34" rx="6" className="fill-sr-blush stroke-sr-gold-dark" strokeWidth="1.5" />
        <rect x="150" y="128" width="40" height="34" rx="6" className="fill-sr-blush stroke-sr-gold-dark" strokeWidth="1.5" />
        <circle cx="228" cy="78" r="4" className="fill-sr-saffron" />
      </svg>
    );
  return (
    <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true" focusable="false">
      <rect x="40" y="12" width="200" height="186" rx="14" className="fill-white stroke-sr-saffron" strokeWidth="1.5" />
      <circle cx="58" cy="30" r="3.5" className="fill-sr-mulberry" />
      <circle cx="222" cy="30" r="3.5" className="fill-sr-saffron" />
      <rect x="96" y="42" width="124" height="14" rx="7" className="fill-sr-mulberry" />
      <rect x="128" y="64" width="92" height="8" rx="4" className="fill-sr-blush" />
      {kind === 'checklist' ? (
        [92, 122, 152].map((y, i) => (
          <g key={y}>
            <rect x="206" y={y} width="14" height="14" rx="3" className="fill-white stroke-sr-gold-dark" strokeWidth="1.5" />
            <rect x={196 - (110 - i * 22)} y={y + 4} width={110 - i * 22} height="6" rx="3" className="fill-sr-line-light" />
          </g>
        ))
      ) : (
        <>
          {[92, 106, 120].map((y, i) => (
            <rect key={y} x={220 - (160 - i * 26)} y={y} width={160 - i * 26} height="6" rx="3" className="fill-sr-line-light" />
          ))}
          <rect x="60" y="144" width="160" height="38" rx="8" className="fill-sr-blush-tint stroke-sr-line-light" strokeWidth="1" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={186 - i * 30} y={172 - (12 + i * 5)} width="18" height={12 + i * 5} rx="3" className={i === 3 ? 'fill-sr-saffron' : 'fill-sr-mulberry'} />
          ))}
        </>
      )}
    </svg>
  );
}

export default function SrResourceCover({
  kind,
  photo,
  size,
  format,
}: {
  kind: ResourceKind;
  /** public/fa/img/<key>.webp — the source guide's photograph. */
  photo?: string;
  size: 'card' | 'hero';
  /** Latin format badge (the "luggage tag"), card only. */
  format?: string;
}) {
  if (size === 'hero')
    return (
      <div aria-hidden="true" className="mx-auto w-full max-w-[180px] motion-safe:animate-sr-fade sm:max-w-[220px] lg:max-w-[280px]">
        <Sheet kind={kind} />
      </div>
    );
  return (
    <div aria-hidden="true" className="relative h-[148px] overflow-hidden bg-sr-mulberry sm:h-[132px]">
      {photo && (
        <Image
          src={`/fa/img/${photo}.webp`}
          alt=""
          fill
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
          className="object-cover opacity-[0.78] transition-transform duration-[250ms] ease-out motion-safe:group-hover:scale-[1.03]"
        />
      )}
      <div className="absolute inset-0 bg-sr-cover-foot" />
      <div className="absolute inset-x-0 bottom-0 top-3 mx-auto w-[62%] max-w-[200px] transition-transform duration-[250ms] ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-[1.5deg]">
        <Sheet kind={kind} />
      </div>
      {format && (
        <span dir="ltr" className="absolute end-3 top-3 rounded-full bg-sr-saffron px-2.5 py-0.5 font-sr-num text-[11px] font-bold text-sr-mulberry-deep">
          {format}
        </span>
      )}
    </div>
  );
}
