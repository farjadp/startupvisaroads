// ============================================================================
// Component: components/silk-road/destinations/SrDestinationCard.tsx
// One destination on /fa/destinations (spec 01 §5‌د, Stitch .vr-card): the
// photograph (or the drawn fallback for the two without one) under the card
// scrim, the flag-and-name pill, the status stamp pressed at −3° on the
// photo, the live eyebrow, name and body, then the compare button and the
// guide link. Paired cards carry a numbered gold tab (1 / 2) that rises in.
//
// No hooks: the catalogue owns the state and passes the slot and handler.
// The guide link is a plain <a> in the server HTML whatever the filter.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import SrStamp from '../SrStamp';
import SrLatin from '../guide/SrLatin';
import type { DestinationEntry } from '@/lib/silk-road/compare';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { toPersianDigits as fa } from '@/lib/fa/format';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export type CardEntry = Pick<
  DestinationEntry,
  'key' | 'name' | 'href' | 'image' | 'imageAlt' | 'eyebrow' | 'summary' | 'linkText' | 'status' | 'statusTone' | 'flag'
>;

export default function SrDestinationCard({
  d,
  slot,
  pairOpen,
  onCompare,
  headingId,
  eager = false,
}: {
  d: CardEntry;
  /** 1 or 2 when this destination is in the compare pair. */
  slot: 1 | 2 | null;
  /** The compare panel is open (changes the button's words). */
  pairOpen: boolean;
  onCompare: (key: string) => void;
  headingId: string;
  /** The first row of cards loads eagerly; the rest lazily. */
  eager?: boolean;
}) {
  const label = slot ? L.compareIn(fa(`${slot}/۲`)) : pairOpen ? L.compareAdd : L.compareStart;
  return (
    <article
      aria-labelledby={headingId}
      className={`group relative flex h-full flex-col overflow-hidden rounded-sr-panel border bg-white shadow-sr-card transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-sr-card-hover motion-safe:hover:-translate-y-[3px] ${
        slot ? 'border-sr-saffron' : 'border-sr-line-light'
      }`}
    >
      {/* Numbered tab of a paired card (creative detail 3). */}
      {slot && (
        <span
          key={slot}
          aria-hidden="true"
          className="absolute end-4 top-0 z-[2] grid h-9 w-8 place-items-start justify-center rounded-b-sr-tab bg-sr-saffron pt-1 font-sr-num text-base font-black leading-none text-sr-mulberry-deep shadow-sr-card motion-safe:animate-[fadeUp_150ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          {fa(String(slot))}
        </span>
      )}

      <div className="relative h-[200px] overflow-hidden bg-sr-mulberry md:h-56">
        {d.image ? (
          <Image
            src={`/fa/img/${d.image}.webp`}
            alt={d.imageAlt ?? ''}
            fill
            loading={eager ? 'eager' : 'lazy'}
            sizes="(min-width: 1024px) 400px, (min-width: 720px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          // UK and USA have no photograph: the drawn ground (decorative).
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_40%,theme(colors.sr.saffron/0.3)_0%,transparent_60%),linear-gradient(160deg,theme(colors.sr.mulberry)_0%,theme(colors.sr.mulberry-deep)_100%)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle,theme(colors.sr.saffron-soft/0.3)_1px,transparent_1.5px)] bg-[length:18px_18px] [mask-image:linear-gradient(90deg,black,transparent_80%)]" />
          </div>
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-sr-card-media" />

        <p className="absolute start-3.5 top-3.5 inline-flex max-w-[calc(100%-5rem)] items-center gap-2 rounded-full border border-sr-saffron/45 bg-sr-mulberry-deep/[0.86] px-3 py-1 text-xs font-bold text-white">
          {d.flag && <Flag code={d.flag} className="h-3 w-auto shrink-0" />}
          <span className="truncate">{d.name}</span>
        </p>

        {d.status && d.statusTone && (
          <div className="absolute bottom-3 end-3">
            {/* The stamp is decorative (aria-hidden); its words are read here. */}
            <SrStamp tone={d.statusTone} small press>
              {d.status}
            </SrStamp>
            <span className="sr-only">{d.status}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 px-[22px] pb-[22px] pt-5">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold leading-[1.8] text-sr-ink-muted">
            <SrLatin text={d.eyebrow} />
          </p>
          <h3 id={headingId} className="text-2xl font-black leading-[1.25] text-sr-mulberry">
            {d.name}
          </h3>
          <p className="line-clamp-3 text-sm font-semibold leading-[1.75] text-sr-mulberry-ink">
            <SrLatin text={d.summary} />
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-sr-line-light pt-3.5">
          <button
            type="button"
            data-compare={d.key}
            aria-current={slot ? 'true' : undefined}
            onClick={() => onCompare(d.key)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-black transition-colors duration-150 ${focusNavy} ${
              slot
                ? 'border-[1.5px] border-sr-saffron bg-white text-sr-mulberry'
                : 'bg-sr-saffron text-sr-mulberry-deep hover:bg-sr-saffron-soft'
            }`}
          >
            <span aria-hidden="true" className="font-sr-num text-sm leading-none">
              ⇄
            </span>
            {label}
            <span className="sr-only"> — {d.name}</span>
          </button>
          <Link
            href={d.href}
            className={`group/link inline-flex min-h-11 min-w-0 items-center justify-end gap-1.5 text-end text-[13px] leading-[1.6] font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] transition-[text-decoration-thickness] duration-150 hover:decoration-[3px] ${focusNavy}`}
          >
            <SrLatin text={d.linkText} />
            <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-150 motion-safe:group-hover/link:-translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
