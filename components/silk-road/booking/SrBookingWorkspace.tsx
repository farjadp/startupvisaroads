'use client';
// ============================================================================
// Component: components/silk-road/booking/SrBookingWorkspace.tsx
// The white pane of the booking desk (spec 08 §3 row 2a): h2 + clock strip,
// an optional slot above the calendar, the click-to-load Google frame, and
// the fallback row (new tab, Telegram, WhatsApp).
//
// Hooks for the later booking-flow phase (spec 19-1), no UI now:
//  - `chooser`: a named slot rendered above the frame (a future meeting-type
//    chooser);
//  - `embedUrl`: the frame's URL is a prop and the frame is keyed on it, so a
//    new URL mounts a fresh, unopened frame.
// Tracking (GA4 only, no personal data): booking_calendar_open once per
// frame, booking_calendar_new_tab, booking_contact_click.
// ============================================================================
import React from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { trackBooking, type BookingChannel } from '@/lib/analytics';
import SrBookingFrame, { type BookingFrameCopy } from '../SrBookingFrame';
import SrClockStrip from './SrClockStrip';

export const BOOKING_ALTERNATIVES_ID = 'booking-alternatives';

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const altLink = `inline-flex min-h-11 items-center gap-1.5 rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`;

export default function SrBookingWorkspace({
  title,
  embedUrl,
  pageUrl,
  telegramUrl,
  whatsappUrl,
  frameCopy,
  clocks,
  alternatives,
  whatsappLabel,
  chooser,
}: {
  title: string;
  embedUrl: string;
  pageUrl: string;
  telegramUrl: string;
  whatsappUrl: string;
  frameCopy: BookingFrameCopy;
  clocks: { zones: readonly { id: string; label: string }[]; label: string; workingHours: string; note: string };
  alternatives: string;
  whatsappLabel: string;
  /** Spec 19-1: a future meeting-type chooser above the calendar. Empty today. */
  chooser?: React.ReactNode;
}) {
  const contact = (channel: BookingChannel) => () => trackBooking('booking_contact_click', { locale: 'fa', placement: 'workspace', channel });
  const newTab = () => trackBooking('booking_calendar_new_tab', { locale: 'fa', placement: 'workspace' });

  return (
    <div className="flex h-full flex-col gap-5 px-[18px] py-6 sm:px-7 lg:px-9 lg:py-8">
      <div className="grid gap-4 xl:grid-cols-[1fr_minmax(0,330px)] xl:items-start">
        <h2 id="booking-workspace" className="text-[clamp(21px,2vw,26px)] font-black leading-[1.35] text-sr-mulberry">
          {title}
        </h2>
        <SrClockStrip {...clocks} />
      </div>

      {chooser ? <div data-slot="booking-chooser">{chooser}</div> : null}

      <SrBookingFrame
        key={embedUrl}
        embedUrl={embedUrl}
        pageUrl={pageUrl}
        telegramUrl={telegramUrl}
        copy={frameCopy}
        alternativesId={BOOKING_ALTERNATIVES_ID}
        onOpen={() => trackBooking('booking_calendar_open', { locale: 'fa', placement: 'workspace' })}
        onNewTab={newTab}
      />
      <noscript>
        <p className="text-[13.5px] leading-[1.8] text-sr-mulberry-ink">
          <a href={pageUrl} target="_blank" rel="noopener noreferrer" className={altLink}>
            {frameCopy.newTab}
          </a>
        </p>
      </noscript>

      <div id={BOOKING_ALTERNATIVES_ID} tabIndex={-1} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-sr-line-light pt-3 focus:outline-none">
        <p className="text-[12.5px] font-extrabold text-sr-ink-muted">{alternatives}</p>
        <a href={pageUrl} target="_blank" rel="noopener noreferrer" onClick={newTab} className={altLink}>
          {frameCopy.newTab}
          <span className="sr-only">{frameCopy.newWindow}</span>
        </a>
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" onClick={contact('telegram')} className={altLink}>
          <Send aria-hidden="true" className="h-3.5 w-3.5" />
          {frameCopy.telegram}
          <span className="sr-only">{frameCopy.newWindow}</span>
        </a>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={contact('whatsapp')} className={altLink}>
          <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
          {whatsappLabel}
          <span className="sr-only">{frameCopy.newWindow}</span>
        </a>
      </div>
    </div>
  );
}
