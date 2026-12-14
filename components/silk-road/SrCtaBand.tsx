// ============================================================================
// Component: components/silk-road/SrCtaBand.tsx
// The gold call-to-action band above the footer on every Persian page when
// website v2 is on. Copy: content/fa/silk-road.ts (approved 13 Dec 2026).
// On the home page it takes the place of the old closing «گفت‌وگو کنیم»,
// which pointed at /contact — the second button keeps that path.
//
// With v2 on, the old inner-page contact box (components/ContactCTA.tsx) is
// not rendered, so its actions live here: the band's /contact button stands
// for its «رزرو جلسه‌ی رایگان», and the contact row under the title carries
// its phone, WhatsApp, Telegram support and both emails, from the same
// source (content/contact.ts → MAIN_CONTACT). YouTube and the Telegram
// channel are in SrFooter.
// ============================================================================
import React from 'react';
import { ArrowLeft, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { ctaBand, ui } from '@/content/fa/silk-road';
import { MAIN_CONTACT } from '@/content/contact';
import SrTrackedLink from './SrTrackedLink';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';

const rowLink = `inline-flex min-h-11 items-center gap-2 rounded-sm font-bold underline-offset-4 transition-colors duration-150 hover:underline ${focusRing}`;

export default function SrCtaBand() {
  return (
    <section aria-labelledby="sr-cta-band-title" className="bg-sr-gold font-vazir text-sr-navy">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between md:py-16">
        <div className="min-w-0">
          <h2 id="sr-cta-band-title" className="font-estedad text-[clamp(1.75rem,3.4vw,2.5rem)] font-black leading-[1.4]">
            {ctaBand.title}
          </h2>
          <ul aria-label={ui.contactRowLabel} className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <li>
              <a href={MAIN_CONTACT.tel} className={rowLink}>
                <Phone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="sr-only">{ui.phone}: </span>
                <bdi dir="ltr">{MAIN_CONTACT.phone}</bdi>
              </a>
            </li>
            <li>
              <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={rowLink}>
                <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                {ui.whatsapp}
              </a>
            </li>
            <li>
              <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={rowLink}>
                <Send aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="sr-only">{ui.telegramSupport}: </span>
                <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
              </a>
            </li>
            {MAIN_CONTACT.emails.map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`} className={`${rowLink} break-all`}>
                  <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <bdi dir="ltr">{email}</bdi>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
          <SrTrackedLink
            href={ctaBand.primary.href}
            area="cta"
            className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sr-navy px-7 py-3 font-bold text-white transition-colors duration-150 hover:bg-sr-deep ${focusRing}`}
            label={ctaBand.primary.label}
          >
            {ctaBand.primary.label}
            <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
          </SrTrackedLink>
          <SrTrackedLink
            href={ctaBand.secondary.href}
            area="cta"
            className={`inline-flex min-h-12 items-center justify-center rounded-full border-2 border-sr-navy px-7 py-3 font-bold transition-colors duration-150 hover:bg-sr-navy hover:text-white ${focusRing}`}
          >
            {ctaBand.secondary.label}
          </SrTrackedLink>
        </div>
      </div>
    </section>
  );
}
