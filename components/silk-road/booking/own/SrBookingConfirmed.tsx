'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrBookingConfirmed.tsx
// Step 5, the boarding pass (spec 19-1 §5.6 row 5, creative detail 5): a
// printed ticket with the real reference (Latin, letter-spaced only because
// it is Latin), Jalali date with the Gregorian beside it, time in the
// reader's zone and in Toronto, 60 minutes · Google Meet. The stub on the
// end carries «افزودن به تقویم» (.ics made in the browser, nothing sent)
// and the manage note. The tick draws once; reduced motion shows it drawn.
// Focus lands on the h2 (the parent does it).
// ============================================================================
import React, { forwardRef } from 'react';
import { CalendarPlus, Send } from 'lucide-react';
import { buildIcs } from '@/lib/booking/ics';
import { offsetLabel } from '@/lib/booking/time';
import SrPerforation from '../../SrPerforation';
import SrMeetApps from '../SrMeetApps';
import { withLatinRuns } from '../SrAfterBookingTicket';
import { GOLD, QUIET, RING, STEP_H2 } from './ui';
import { useBookingCopy } from './copy';

export type Confirmed = { ref: string; start: string; end: string; tz: string; manageUrl: string; telegramUrl?: string | null };

const SrBookingConfirmed = forwardRef<HTMLHeadingElement, { booking: Confirmed; zoneName: string; businessZone: string; telegramUrl: string; telegramHandle?: string; onDownload?: () => void }>(
  function SrBookingConfirmed({ booking, zoneName, businessZone, telegramUrl, telegramHandle, onDownload }, ref) {
    const copy = useBookingCopy();
    const C = copy.flow;
    const { fmt } = copy;
    const t = Date.parse(booking.start);
    const tz = booking.tz;
    const date2 = fmt.date2(t, tz);

    const download = () => {
      try {
        const ics = buildIcs({
          ref: booking.ref,
          start: booking.start,
          end: booking.end,
          title: C.eventTitle(booking.ref),
          description: [C.done.meet, booking.manageUrl, booking.telegramUrl ? `${C.telegram.icsLine} ${booking.telegramUrl}` : ''].filter(Boolean).join('\n'),
          url: booking.manageUrl,
        });
        const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `visaroads-${booking.ref}.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        onDownload?.();
      } catch {
        /* The invitation email carries the same event; nothing to recover here. */
      }
    };

    return (
      <div className="flex flex-col gap-5">
        <div className="overflow-hidden rounded-sr-ticket bg-white shadow-sr-desk ring-1 ring-sr-line-light motion-safe:animate-sr-card-in lg:grid lg:grid-cols-[minmax(0,1fr)_auto_230px]">
          {/* Main part of the pass */}
          <div className="flex flex-col gap-5 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-sr-mulberry">
                <svg viewBox="0 0 24 24" className="size-6" fill="none">
                  <path d="M5 12.5 10 17l9-10" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-sr-saffron [stroke-dasharray:1] motion-safe:animate-sr-tick" />
                </svg>
              </span>
              <div>
                <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{C.done.sub}</p>
                <h2 ref={ref} tabIndex={-1} className={STEP_H2}>
                  {C.done.title}
                </h2>
              </div>
            </div>
            <p className="text-[14.5px] leading-[1.9] text-sr-mulberry-ink">{C.done.lead}</p>

            <dl className="m-0 grid grid-cols-2 gap-x-5 gap-y-4 rounded-sr-panel bg-sr-blush-tint p-4">
              <div className="col-span-2 flex flex-col-reverse gap-0.5">
                <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.date}</dt>
                <dd className="m-0 text-[15.5px] font-black leading-[1.6] text-sr-mulberry">
                  {fmt.date(t, tz)}
                  {date2 !== null && <span className="block text-[12.5px] font-bold text-sr-ink-muted">{date2}</span>}
                </dd>
              </div>
              <div className="flex flex-col-reverse gap-0.5">
                <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.time}</dt>
                <dd className="m-0 text-[18px] font-black leading-[1.4] tabular-nums text-sr-mulberry">
                  {fmt.time(t, tz)}
                  {tz !== businessZone && <span className="block text-[12px] font-bold text-sr-ink-muted">{C.time.toronto(fmt.time(t, businessZone))}</span>}
                </dd>
              </div>
              <div className="flex flex-col-reverse gap-0.5">
                <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.zone}</dt>
                <dd className="m-0 text-[14px] font-extrabold leading-[1.6] text-sr-mulberry">
                  {zoneName}
                  <span className="block text-[12px] font-bold text-sr-ink-muted">
                    <bdi dir="ltr">{offsetLabel(t, tz)}</bdi>
                  </span>
                </dd>
              </div>
              <div className="col-span-2 flex flex-col-reverse gap-0.5">
                <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.length}</dt>
                <dd className="m-0 text-[14.5px] font-extrabold text-sr-mulberry">{copy.dir === 'rtl' ? withLatinRuns(C.done.lengthValue) : C.done.lengthValue}</dd>
              </div>
            </dl>

            <p className="text-[13px] leading-[1.9] text-sr-ink-muted">
              {C.done.spam}{' '}
              <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={`${QUIET} !inline !min-h-0`}>
                <Send aria-hidden="true" className="inline size-3.5" /> {copy.telegram}
              </a>
            </p>
          </div>

          <SrPerforation notch="bg-sr-blush" className="lg:hidden" />
          <div aria-hidden="true" className="relative hidden w-0 border-s-2 border-dashed border-sr-line-light lg:block">
            <span className="absolute -start-[10px] -top-[10px] size-[18px] rounded-full border-[1.5px] border-sr-saffron bg-sr-blush" />
            <span className="absolute -bottom-[10px] -start-[10px] size-[18px] rounded-full border-[1.5px] border-sr-saffron bg-sr-blush" />
          </div>

          {/* Stub */}
          <div className="flex flex-col items-center gap-4 bg-sr-mulberry p-6 text-center">
            <p className="text-[12px] font-bold text-white/75">{C.done.ref}</p>
            <p dir="ltr" className="whitespace-nowrap font-sr-num text-[24px] font-bold tracking-[0.12em] text-sr-saffron">
              {booking.ref}
            </p>
            <RefBars value={booking.ref} />
            <button type="button" onClick={download} aria-describedby="booking-ics-hint" className={`${GOLD} w-full`}>
              <CalendarPlus aria-hidden="true" className="size-4" />
              {C.done.ics}
            </button>
            <p id="booking-ics-hint" className="-mt-2 text-[12px] text-white/75">
              {C.done.icsHint}
            </p>
            <p className="text-[12.5px] font-bold text-white/85">{C.done.stub}</p>
          </div>
        </div>

        <SrMeetApps newWindow={copy.newWindow} copy={copy.meetApps} />

        {booking.telegramUrl ? (
          <div className={`flex flex-col items-start gap-2 rounded-sr-panel border p-4 ${telegramHandle ? 'border-sr-saffron bg-sr-saffron/[0.08]' : 'border-sr-line-light bg-white'}`}>
            {telegramHandle && <p className="text-[14.5px] font-black text-sr-mulberry">{C.telegram.checklistTitle}</p>}
            <p className="text-[13px] leading-[1.9] text-sr-mulberry-ink">{telegramHandle ? C.telegram.checklistFor(telegramHandle) : C.telegram.hint}</p>
            <a href={booking.telegramUrl} target="_blank" rel="noopener noreferrer" className={GOLD}>
              <Send aria-hidden="true" className={copy.dir === 'rtl' ? 'size-4 -scale-x-100' : 'size-4'} />
              {C.telegram.button}
            </a>
          </div>
        ) : null}

        <div className="rounded-sr-panel border border-sr-line-light bg-white p-4">
          <p className="text-[14px] font-black text-sr-mulberry">{C.done.manage}</p>
          <p className="mt-1 text-[13px] leading-[1.9] text-sr-mulberry-ink">{C.done.manageHint}</p>
          <a href={booking.manageUrl.slice(booking.manageUrl.indexOf('#'))} className={`mt-2 inline-flex min-h-11 items-center break-all rounded-sm text-[13px] font-bold text-sr-mulberry underline underline-offset-4 ${RING}`}>
            {C.done.manage}
          </a>
        </div>
      </div>
    );
  },
);

export default SrBookingConfirmed;

/** A decorative “barcode” made from the reference: bars only, no data. Shared with the manage view. */
export function RefBars({ value }: { value: string }) {
  return (
    <span aria-hidden="true" className="flex h-9 items-stretch gap-[3px]">
      {value
        .replace(/-/g, '')
        .split('')
        .map((ch, i) => (
          <span key={i} className={`bg-white/80 ${ch.charCodeAt(0) % 3 === 0 ? 'w-[3px]' : ch.charCodeAt(0) % 3 === 1 ? 'w-[1.5px]' : 'w-[2px]'}`} />
        ))}
    </span>
  );
}
