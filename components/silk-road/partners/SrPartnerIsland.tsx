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
import { SR_OPEN_BOOKING, SR_BOOKING_ANCHOR, type BookingFrameCopy } from '../SrBookingFrame';
import SrFocusedBookingFrame from '../SrFocusedBookingFrame';
import { textLink } from '../buttons';

export function SrPartnerCta({ label, placement, className, locale = 'fa' }: { label: string; placement: PartnerPlacement; className: string; locale?: 'fa' | 'en' }) {
  return (
    <a
      href={`#${SR_BOOKING_ANCHOR}`}
      onClick={() => {
        trackPartner('partner_cta_click', { locale, placement });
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
  locale = 'fa',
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
  /** English v2: analytics locale and the new-window note (copy.newWindow). */
  locale?: 'fa' | 'en';
}) {
  return (
    <>
      <SrFocusedBookingFrame
        embedUrl={embedUrl}
        pageUrl={pageUrl}
        telegramUrl={telegramUrl}
        copy={copy}
        alternativesId="pt-alternatives"
        onOpen={() => trackPartner('partner_calendar_open', { locale, placement: 'booking' })}
        onNewTab={() => trackPartner('partner_calendar_new_tab', { locale, placement: 'booking' })}
      />
      <div id="pt-alternatives" tabIndex={-1} className="mt-5 rounded-sr-row border border-sr-line-light bg-white p-4 text-sm outline-none">
        <p className="leading-[1.9] text-sr-ink">{fallback}</p>
        <div className="mt-1 flex flex-wrap gap-x-6">
          <a
            href={`mailto:${email}`}
            onClick={() => trackPartner('partner_contact_click', { locale, placement: 'booking', channel: 'email' })}
            className={textLink}
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            {emailLabel}: <bdi dir="ltr">{email}</bdi>
          </a>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackPartner('partner_contact_click', { locale, placement: 'booking', channel: 'telegram' })}
            className={textLink}
          >
            <Send aria-hidden="true" className="h-4 w-4" />
            {telegramLabel}: <bdi dir="ltr">{telegramHandle}</bdi>
            <span className="sr-only">{locale === 'en' ? ` ${copy.newWindow}` : ' (در پنجره‌ی تازه)'}</span>
          </a>
        </div>
      </div>
    </>
  );
}

/**
 * Phones only (spec 21 L9): «رزرو تماس همکاری» → #book once the hero has
 * scrolled away. It steps aside while the calendar, the closing band or the
 * footer is on screen, and on short viewports (landscape phones). Hidden
 * means invisible + inert, so it is never a tab stop; when shown, a focused
 * control it would cover is scrolled clear (WCAG 2.4.11).
 */
export function SrPartnerStickyBar({ label, heroId, locale = 'fa' }: { label: string; heroId: string; locale?: 'fa' | 'en' }) {
  const [show, setShow] = React.useState(false);
  const bar = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const hero = document.getElementById(heroId);
    const blockers = [document.getElementById(SR_BOOKING_ANCHOR), document.getElementById('sr-cta-band-title')?.closest('section'), document.querySelector('footer')].filter(
      (x): x is HTMLElement => !!x,
    );
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setShow(!seen.get(hero) && !blockers.some((b) => seen.get(b)));
    });
    io.observe(hero);
    blockers.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [heroId]);
  React.useEffect(() => {
    if (!show) return;
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      const h = bar.current?.offsetHeight ?? 0;
      if (!h || bar.current?.contains(t) || !t.getBoundingClientRect) return;
      const over = t.getBoundingClientRect().bottom - (window.innerHeight - h - 8);
      if (over > 0) window.scrollBy({ top: over });
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, [show]);
  return (
    <div
      ref={bar}
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-sr-line-light bg-white/95 p-3 backdrop-blur transition-[transform,visibility] duration-300 motion-reduce:transition-none lg:hidden [@media(max-height:500px)]:hidden ${
        show ? 'visible translate-y-0' : 'invisible translate-y-full'
      }`}
    >
      <SrPartnerCta label={label} placement="sticky" locale={locale} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sr-saffron px-6 font-extrabold text-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry" />
    </div>
  );
}
