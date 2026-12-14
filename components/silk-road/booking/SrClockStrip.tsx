'use client';
// ============================================================================
// Component: components/silk-road/booking/SrClockStrip.tsx
// Three wall clocks (spec 08 §5.4, §12.1): Tehran, Toronto, Helsinki. The
// server renders the names and «—» only (no hydration mismatch); the client
// fills the times and ticks on the minute. The city inside 09:00–17:00 gets
// a saffron dot. Display only: no select, no state sent anywhere.
// ============================================================================
import React, { useEffect, useState } from 'react';
import { clockIn, faClock, msToNextMinute, type ClockReading } from '@/lib/silk-road/booking';

export default function SrClockStrip({
  zones,
  label,
  workingHours,
  note,
}: {
  zones: readonly { id: string; label: string }[];
  label: string;
  workingHours: string;
  note: string;
}) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let interval: number | undefined;
    setNow(new Date());
    const first = window.setTimeout(() => {
      setNow(new Date());
      interval = window.setInterval(() => setNow(new Date()), 60_000);
    }, msToNextMinute(new Date()));
    return () => {
      window.clearTimeout(first);
      if (interval) window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="flex flex-col gap-1.5">
      <dl aria-label={label} className="m-0 grid grid-cols-3 overflow-hidden rounded-sr-card bg-sr-blush-tint">
        {zones.map((z, i) => {
          const r: ClockReading | null = now ? clockIn(z.id, now) : null;
          return (
            <div key={z.id} title={z.id} className={`flex min-w-0 flex-col items-center gap-0.5 px-3 py-2 ${i > 0 ? 'border-s border-sr-line-light' : ''}`}>
              <dt className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-sr-ink-muted">
                {r?.working && (
                  <>
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-sr-saffron ring-2 ring-sr-saffron/30" />
                    <span className="sr-only">{workingHours}: </span>
                  </>
                )}
                {z.label}
              </dt>
              <dd className="m-0 text-[15px] font-black tabular-nums text-sr-mulberry">{r ? faClock(r) : '—'}</dd>
            </div>
          );
        })}
      </dl>
      <p className="text-[12.5px] leading-[1.7] text-sr-ink-muted">{note}</p>
    </div>
  );
}
