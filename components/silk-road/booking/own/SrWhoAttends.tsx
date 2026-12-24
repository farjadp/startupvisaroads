'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrWhoAttends.tsx
// Under the chosen time: who the reader will meet. The people sure to be in
// the session at that instant come first, large, with photo, role and
// LinkedIn; the mentors who may join follow, small and quieter. Without a
// crew (the idea-assessment flow) or anyone to show, it renders nothing.
// ============================================================================
import React from 'react';
import { useBookingCopy } from './copy';
import { whoAttends, type Attendee } from '@/lib/booking/attendance';

function Face({ m, size, fa }: { m: Attendee; size: 'lg' | 'sm'; fa: boolean }) {
  const box = size === 'lg' ? 'size-14 text-[18px]' : 'size-10 text-[14px]';
  if (m.photo) {
    // A plain <img>: admin portraits may be external or data: URLs.
    return <img src={m.photo} alt="" className={`${box} shrink-0 rounded-full border-2 border-sr-saffron object-cover object-top`} />;
  }
  const letter = (fa ? m.nameFa : m.name).trim().charAt(0);
  return (
    <span aria-hidden="true" className={`${box} flex shrink-0 items-center justify-center rounded-full border-2 border-dashed border-sr-saffron/70 bg-sr-paper-warm font-black text-sr-mulberry`}>
      {letter}
    </span>
  );
}

export default function SrWhoAttends({ t, crew }: { t: number; crew?: Attendee[] }) {
  const copy = useBookingCopy();
  const C = copy.flow.time;
  const fa = copy.locale === 'fa';
  if (!crew?.length) return null;
  const { sure, maybe } = whoAttends(t, crew);
  if (!sure.length && !maybe.length) return null;
  const name = (m: Attendee) => (fa ? m.nameFa : m.name);
  const role = (m: Attendee) => (fa ? m.roleFa : m.role);

  return (
    <section aria-labelledby="who-attends" className="flex flex-col gap-4 rounded-sr-card border-[1.5px] border-sr-saffron/70 bg-white px-4 py-4">
      <h3 id="who-attends" className="text-[15px] font-black text-sr-mulberry-ink">{C.attendTitle}</h3>

      {sure.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{C.attendSure}</p>
          <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-6">
            {sure.map((m) => (
              <li key={m.id} className="flex min-w-0 items-center gap-3">
                <Face m={m} size="lg" fa={fa} />
                <div className="flex min-w-0 flex-col">
                  <span className="text-[15px] font-black text-sr-mulberry-ink">{name(m)}</span>
                  <span className="text-[12.5px] font-bold leading-[1.7] text-sr-ink-muted">{role(m)}</span>
                  {m.linkedin && (
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="w-fit text-[12.5px] font-bold text-sr-mulberry underline decoration-sr-saffron underline-offset-4">
                      {C.linkedin}
                      <span className="sr-only"> ({name(m)}, {copy.newWindow})</span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {maybe.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-sr-line-light pt-3">
          <p className="text-[12.5px] font-extrabold text-sr-ink-muted">{C.attendMaybe}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-3">
            {maybe.map((m) => (
              <li key={m.id} className="flex items-center gap-2">
                <Face m={m} size="sm" fa={fa} />
                <span className="flex flex-col">
                  {m.linkedin ? (
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="text-[13px] font-bold text-sr-mulberry-ink underline decoration-sr-saffron/60 underline-offset-4">
                      {name(m)}
                      <span className="sr-only"> ({C.linkedin}, {copy.newWindow})</span>
                    </a>
                  ) : (
                    <span className="text-[13px] font-bold text-sr-mulberry-ink">{name(m)}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[12px] font-bold leading-[1.8] text-sr-ink-muted">{C.attendNote}</p>
        </div>
      )}
    </section>
  );
}
