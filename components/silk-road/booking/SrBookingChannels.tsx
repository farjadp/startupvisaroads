'use client';
// ============================================================================
// Component: components/silk-road/booking/SrBookingChannels.tsx
// «کمک لازم دارید؟» (spec 08 §3 row 5): the English page's contact block in
// navy — phone, WhatsApp, both emails, Telegram support, YouTube — and the
// webinar link. Every value comes from MAIN_CONTACT; each click is a
// booking_contact_click with the channel only.
// ============================================================================
import React from 'react';
import { Mail, MessageCircle, Phone, Send, Youtube } from 'lucide-react';
import { MAIN_CONTACT } from '@/content/contact';
import { trackBooking, type BookingChannel } from '@/lib/analytics';
import SrTrackedLink from '../SrTrackedLink';

const ringGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';
const card = `flex min-h-11 items-center gap-3 rounded-sr-card bg-white/[0.06] px-4 py-3 text-[14px] font-bold text-white/90 ring-1 ring-white/10 transition-[color,transform] duration-150 hover:text-sr-saffron motion-safe:hover:-translate-y-0.5 ${ringGold}`;

export default function SrBookingChannels({
  title,
  labels,
  webinar,
  locale = 'fa',
}: {
  title: string;
  labels: { phone: string; whatsappChat: string; email: string; telegramSupport: string; youtube: string; newWindow: string };
  /** Omitted where the page's language has no webinar page. */
  webinar?: { lead: string; label: string; href: string };
  locale?: string;
}) {
  const on = (channel: BookingChannel) => () => trackBooking('booking_contact_click', { locale, placement: 'channels', channel });
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
  return (
    <section aria-labelledby="booking-help" className="bg-sr-mulberry px-4 py-16 text-white md:px-[5.5%]">
      <div className="mx-auto max-w-sr-desk">
        <h2 id="booking-help" className="text-[clamp(22px,2.2vw,28px)] font-black leading-[1.35] text-sr-parchment">
          {title}
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li>
            <a href={MAIN_CONTACT.tel} onClick={on('phone')} className={card}>
              <Phone aria-hidden="true" className="h-5 w-5 shrink-0 text-sr-saffron" />
              <span className="sr-only">{labels.phone}: </span>
              <bdi dir="ltr">{MAIN_CONTACT.phone}</bdi>
            </a>
          </li>
          <li>
            <a href={MAIN_CONTACT.whatsapp} {...ext} onClick={on('whatsapp')} className={card}>
              <MessageCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-sr-saffron" />
              {labels.whatsappChat}
              <span className="sr-only">{labels.newWindow}</span>
            </a>
          </li>
          <li>
            <a href={MAIN_CONTACT.telegram} {...ext} onClick={on('telegram')} className={card}>
              <Send aria-hidden="true" className="h-5 w-5 shrink-0 text-sr-saffron" />
              <span className="sr-only">{labels.telegramSupport}: </span>
              <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
            </a>
          </li>
          {MAIN_CONTACT.emails.map((e) => (
            <li key={e}>
              <a href={`mailto:${e}`} onClick={on('email')} className={`${card} break-all`}>
                <Mail aria-hidden="true" className="h-5 w-5 shrink-0 text-sr-saffron" />
                <span className="sr-only">{labels.email}: </span>
                <bdi dir="ltr">{e}</bdi>
              </a>
            </li>
          ))}
          <li>
            <a href={MAIN_CONTACT.youtube} {...ext} onClick={on('youtube')} className={card}>
              <Youtube aria-hidden="true" className="h-5 w-5 shrink-0 text-sr-saffron" />
              <span className="sr-only">{labels.youtube}: </span>
              <bdi dir="ltr">{MAIN_CONTACT.youtubeHandle}</bdi>
            </a>
          </li>
        </ul>
        {webinar && (
          <p className="mt-6 text-[14px] text-white/85">
            {webinar.lead}{' '}
            <SrTrackedLink href={webinar.href} area="page" className={`inline-flex min-h-11 items-center rounded-sm font-extrabold text-sr-saffron-soft underline underline-offset-4 hover:text-white ${ringGold}`}>
              {webinar.label}
            </SrTrackedLink>
          </p>
        )}
      </div>
    </section>
  );
}
