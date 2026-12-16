// ============================================================================
// Component: components/silk-road/booking/SrAfterBookingTicket.tsx
// «پس از رزرو» (spec 08 §3 row 3, §12.2): what Google sends after a booking,
// as a perforated ticket. Guidance, never a confirmation: we cannot see a
// booking, so nothing here claims one was made.
// ============================================================================
import React from 'react';
import Reveal from '@/components/fa/motion/Reveal';
import SrPerforation from '../SrPerforation';
import SrMeetApps, { CalendarMark, MeetMark } from './SrMeetApps';

/** Keep Latin product names («Google Meet», «Google Calendar») on one line inside the Persian text. */
export function withLatinRuns(text: string): React.ReactNode {
  return text.split(/([A-Za-z][A-Za-z ]*[A-Za-z])/).map((part, i) =>
    /^[A-Za-z]/.test(part) ? (
      <bdi key={i} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export default function SrAfterBookingTicket({
  sub,
  title,
  meta,
  notice,
  stub,
  newWindow = '(در پنجره‌ی تازه)',
  meetApps,
  latinRuns = true,
}: {
  sub: string;
  title: string;
  meta: readonly { k: string; v: string }[];
  notice: string;
  stub: string;
  /** Screen-reader note for new-window links (Persian by default). */
  newWindow?: string;
  /** The Meet panel's words (Persian by default). */
  meetApps?: React.ComponentProps<typeof SrMeetApps>['copy'];
  /** Keep Latin runs on one line inside RTL text; off on English pages. */
  latinRuns?: boolean;
}) {
  return (
    <section aria-labelledby="after-booking" className="bg-sr-blush px-4 py-16 md:px-[5.5%]">
      <Reveal className="mx-auto max-w-[760px]">
        <div className="overflow-hidden rounded-sr-ticket bg-white shadow-sr-desk md:grid md:grid-cols-[1fr_auto_200px]">
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-sr-blush-tint">
                <svg viewBox="0 0 24 24" className="size-5" fill="none">
                  <path d="M5 12.5 10 17l9-10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-sr-mulberry motion-safe:animate-sr-tick" />
                </svg>
              </span>
              <div>
                <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{sub}</p>
                <h2 id="after-booking" className="text-[21px] font-black leading-[1.4] text-sr-mulberry">
                  {title}
                </h2>
              </div>
            </div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-3">
              {meta.map((m) => (
                <div key={m.k} className="flex flex-col-reverse">
                  <dt className="text-[12.5px] font-bold text-sr-ink-muted">{m.k}</dt>
                  <dd className="m-0 text-balance text-[14.5px] font-black leading-[1.6] text-sr-mulberry">{latinRuns ? withLatinRuns(m.v) : m.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 rounded-sr-card bg-sr-blush-tint px-4 py-3 text-[13.5px] leading-[1.8] text-sr-mulberry-ink">{notice}</p>
            <div className="mt-4">
              <SrMeetApps newWindow={newWindow} {...(meetApps ? { copy: meetApps } : {})} />
            </div>
          </div>
          <SrPerforation notch="bg-sr-blush" className="md:hidden" />
          <div aria-hidden="true" className="hidden w-px border-s-2 border-dashed border-sr-line-light md:block" />
          <div className="flex items-center justify-center gap-4 p-6 md:flex-col">
            <span className="flex items-center gap-3">
              <CalendarMark className="size-9" />
              <MeetMark className="h-9 w-10" />
            </span>
            <p className="text-center text-[13px] font-bold leading-[1.7] text-sr-ink-muted">{stub}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
