'use client';
// ============================================================================
// Component: components/silk-road/partners/SrPartnerIsland.tsx
// The client parts of /fa/partners v2 (spec 21 §5.4): the «رزرو تماس» links
// (a plain #book link that also opens the frame) and the partner calendar in
// SrBookingFrame with the email / Telegram alternatives. The analytics calls
// are the live page's own (trackPartner, same names and placements); nothing
// new is tracked.
// ============================================================================
import React from 'react';
import { CalendarDays, Mail, Send } from 'lucide-react';
import { trackPartner, type PartnerPlacement } from '@/lib/analytics';
import SrBookingFrame, { SR_OPEN_BOOKING, SR_BOOKING_ANCHOR, type BookingFrameCopy } from '../SrBookingFrame';
import { textLink } from '../buttons';

export function SrPartnerCta({ label, placement, className }: { label: string; placement: PartnerPlacement; className: string }) {
  return (
    <a
      href={`#${SR_BOOKING_ANCHOR}`}
      onClick={() => {
        trackPartner('partner_cta_click', { locale: 'fa', placement });
        window.dispatchEvent(new CustomEvent(SR_OPEN_BOOKING));
      }}
      className={className}
    >
      <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0" />
      {label}
    </a>
  );
}

export function SrPartnerBooking({
  embedUrl,
  pageUrl,
  copy,
  email,
  emailLabel,
  telegramUrl,
  telegramLabel,
  telegramHandle,
  fallback,
}: {
  embedUrl: string;
  pageUrl: string;
  copy: BookingFrameCopy;
  email: string;
  emailLabel: string;
  telegramUrl: string;
  telegramLabel: string;
  telegramHandle: string;
  fallback: string;
}) {
  return (
    <>
      <SrBookingFrame
        embedUrl={embedUrl}
        pageUrl={pageUrl}
        telegramUrl={telegramUrl}
        copy={copy}
        alternativesId="pt-alternatives"
        onOpen={() => trackPartner('partner_calendar_open', { locale: 'fa', placement: 'booking' })}
        onNewTab={() => trackPartner('partner_calendar_new_tab', { locale: 'fa', placement: 'booking' })}
      />
      <div id="pt-alternatives" tabIndex={-1} className="mt-5 rounded-sr-row border border-sr-line-light bg-white p-4 text-sm outline-none">
        <p className="leading-[1.9] text-sr-ink">{fallback}</p>
        <div className="mt-1 flex flex-wrap gap-x-6">
          <a
            href={`mailto:${email}`}
            onClick={() => trackPartner('partner_contact_click', { locale: 'fa', placement: 'booking', channel: 'email' })}
            className={textLink}
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            {emailLabel}: <bdi dir="ltr">{email}</bdi>
          </a>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackPartner('partner_contact_click', { locale: 'fa', placement: 'booking', channel: 'telegram' })}
            className={textLink}
          >
            <Send aria-hidden="true" className="h-4 w-4" />
            {telegramLabel}: <bdi dir="ltr">{telegramHandle}</bdi>
            <span className="sr-only"> (در پنجره‌ی تازه)</span>
          </a>
        </div>
      </div>
    </>
  );
}
