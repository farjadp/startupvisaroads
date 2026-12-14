// ============================================================================
// Component: components/silk-road/journal/SrDateStamp.tsx
// The date-due stamp (spec 09 creative 1): the article's real publication
// date, Persian, in a small rubber-stamp outline turned −3° like a library
// due-date stamp. A <time> element; gold-ink on light grounds (≥ 5.6:1),
// gold-soft on navy and photographs.
// ============================================================================
import React from 'react';

export default function SrDateStamp({ date, iso, tone = 'light', className = '' }: { date: string; iso: string; tone?: 'light' | 'dark'; className?: string }) {
  return (
    <time
      dateTime={iso}
      className={`inline-block -rotate-3 whitespace-nowrap rounded-[6px] border px-1.5 text-[11.5px] font-extrabold leading-5 ${
        tone === 'dark' ? 'border-sr-saffron-soft/70 text-sr-saffron-soft' : 'border-sr-gold-ink/70 text-sr-gold-ink'
      } ${className}`}
    >
      {date}
    </time>
  );
}
