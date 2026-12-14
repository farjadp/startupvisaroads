// ============================================================================
// Component: components/silk-road/guide/SrComparisonCards.tsx
// Comparison cards (spec 04 §5.7): a paper tab with the code or label, a 3px
// saffron top rule, the value, and the note. Used for a page's live facts
// (O-1A / EB-1A / EB-2 NIW; the four founder-readiness facts) and for the
// three kinds of designated organisation. A card with an href links to its
// own guide; the rest are plain. Every word is passed in from live content.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { ArrowLeft } from 'lucide-react';
import SrLatin from './SrLatin';

export type SrCard = { code: string; value?: string; note?: string; href?: string; figure?: React.ReactNode };

export default function SrComparisonCards({ cards, label, cols }: { cards: SrCard[]; label?: string; cols?: 3 | 4 }) {
  const grid = (cols ?? (cards.length >= 4 ? 4 : 3)) === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3';
  return (
    <ul aria-label={label} className={`not-prose m-0 grid list-none grid-cols-1 gap-x-4 gap-y-9 p-0 pt-5 ${grid}`}>
      {cards.map((c) => {
        const body = (
          <>
            {/* The paper tab */}
            <span className="absolute -top-[22px] start-4 rounded-t-sr-tab border border-b-0 border-sr-parchment-edge bg-sr-parchment px-3 pb-0.5 pt-1 text-xs font-black text-sr-mulberry">
              <SrLatin text={c.code} />
            </span>
            {c.figure}
            {c.value && (
              <span className="block text-lg font-black leading-[1.6] text-sr-mulberry">
                <SrLatin text={c.value} />
              </span>
            )}
            {c.note && (
              <span className="mt-1.5 block text-sm leading-[1.9] text-sr-ink-muted">
                <SrLatin text={c.note} />
              </span>
            )}
            {c.href && <ArrowLeft aria-hidden="true" className="mt-auto h-4 w-4 self-end text-sr-mulberry transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />}
          </>
        );
        const box =
          'relative flex h-full flex-col gap-1 rounded-sr-card rounded-ss-none border border-sr-line-light border-t-[3px] border-t-sr-saffron bg-white p-5 pt-4 shadow-sr-paper motion-safe:animate-sr-rise';
        return (
          <li key={c.code} className="m-0 p-0">
            {c.href ? (
              <Link
                href={c.href}
                className={`group ${box} transition-[transform,border-color] duration-200 hover:border-sr-saffron motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry`}
              >
                {body}
              </Link>
            ) : (
              <div className={box}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
