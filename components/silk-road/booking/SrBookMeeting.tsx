// ============================================================================
// Component: components/silk-road/booking/SrBookMeeting.tsx
// /fa/book-meeting, website v2 only (spec 08). Server composition: JSON-LD
// (WebPage + BreadcrumbList; no Event/Reservation — we never see a booking),
// the sub-bar with the h1, the booking desk (workspace + side panel), the
// «after booking» ticket, the rules and the channels. The shell adds the
// CTA band and the footer.
//
// Booking: when own booking is on (spec 19-1 phase 2, lib/booking/config
// bookingMode), the desk's white pane is our own flow (SrOwnBooking). When it
// is off, or the calendar fails at run time, the pane is SrBookingUnavailable
// (Telegram and WhatsApp). Google's appointment frame is no longer offered
// (15 Dec 2026).
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd } from '@/lib/fa/content';
import { MAIN_CONTACT } from '@/content/contact';
import { bookingLabels as L } from '@/content/fa/silk-road-labels';
import { ctaBand } from '@/content/fa/silk-road';
import SrDesk from '../SrDesk';
import SrBookingBar from './SrBookingBar';
import SrBookingUnavailable from './SrBookingUnavailable';
import SrBookingAside from './SrBookingAside';
import SrAfterBookingTicket from './SrAfterBookingTicket';
import SrBookingRules from './SrBookingRules';
import SrBookingChannels from './SrBookingChannels';
import SrOwnBooking from './own/SrOwnBooking';
import SrMomentsStrip from './SrMomentsStrip';
import type { Moment } from '@/lib/team-photos';
import { bookingMode, readRules, retentionMonths } from '@/lib/booking/config';
import { HORIZON_OPTIONS, QUIZ_TITLES, ROUTE_OPTIONS, STAGE_OPTIONS } from '@/content/fa/booking-options';
import { flow } from '@/content/fa/booking';
import { createBookingAction, viewBookingAction, cancelBookingAction } from '@/app/[locale]/(public)/book-meeting/actions';

/** Photos (admin «همکاران» or the shipped set): the first call photo goes in the side panel, five more in the strip. */
export default function SrBookMeeting({ title, description, image, photos = [] }: { title: string; description: string; image: string; photos?: Moment[] }) {
  const asidePhoto = photos.find((p) => p.url.includes('call')) ?? photos[0];
  const strip = photos.filter((p) => p !== asidePhoto);
  const url = `${SITE_URL}/fa/book-meeting`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': url,
      url,
      name: title,
      description,
      inLanguage: 'fa-IR',
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
    },
    breadcrumbJsonLd(SITE_URL, [
      { name: L.crumbHome, path: '' },
      { name: L.crumb, path: '/book-meeting' },
    ]),
  ];

  const unavailable = <SrBookingUnavailable newWindow={L.newWindow} />;
  const own = bookingMode() !== 'off';
  const main = own ? (
    <>
      <noscript>
        <p className="mx-[18px] mt-6 rounded-sr-card bg-sr-blush-tint px-4 py-3 text-[13.5px] leading-[1.8] text-sr-mulberry-ink sm:mx-7 lg:mx-9">
          {flow.noscript}{' '}
          <a href={MAIN_CONTACT.telegram} className="font-bold underline underline-offset-4">
            {L.telegram}
          </a>
          {' · '}
          <a href={MAIN_CONTACT.whatsapp} className="font-bold underline underline-offset-4">
            {L.whatsapp}
          </a>
        </p>
      </noscript>
      <SrOwnBooking
        options={{ route: ROUTE_OPTIONS, stage: STAGE_OPTIONS, horizon: HORIZON_OPTIONS, horizonTitle: QUIZ_TITLES.horizon }}
        businessZone={readRules().zone}
        retentionMonths={retentionMonths()}
        privacyHref="/en/privacy"
        telegramUrl={MAIN_CONTACT.telegram}
        fallback={unavailable}
        create={createBookingAction}
        view={viewBookingAction}
        cancel={cancelBookingAction}
      />
    </>
  ) : (
    unavailable
  );

  return (
    <div className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink">
      <JsonLd data={ld} />
      <SrBookingBar title={L.h1} steps={[]} stepsLabel={L.stepsLabel} crumbs={[{ label: L.crumbHome, href: '/' }, { label: L.crumb }]} />

      <div className="px-4 pb-[38px] pt-7 md:px-[5.5%]">
        <div className="mx-auto max-w-sr-desk">
          {own && (
            <p className="mb-4 flex items-start gap-2 text-[13px] font-bold leading-[1.8] text-sr-mulberry-ink">
              <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-sr-gold-dark" />
              {flow.notice}
            </p>
          )}
          <SrDesk
            ratio="booking"
            className="lg:[html[data-own-booking=done]_&]:grid-cols-1"
            asideLabel={L.asideTitle}
            main={main}
            aside={
              <SrBookingAside
                title={L.asideTitle}
                lead={L.asideLead}
                list={L.asideList}
                photo={asidePhoto ? { src: asidePhoto.url, alt: asidePhoto.caption || L.asideAlt } : { src: '/fa/img/contact.webp', alt: L.asideAlt }}
                foot={{ lead: L.asideFoot, label: ctaBand.primary.label, href: ctaBand.primary.href }}
              />
            }
          />
        </div>
      </div>

      {/* The sample «after booking» pass; once the real one is on screen (own booking done or managed) it hides. */}
      <div className="[html[data-own-booking=done]_&]:hidden">
        <SrAfterBookingTicket sub={L.ticketSub} title={L.ticketTitle} meta={L.ticketMeta} notice={L.ticketNotice} stub={L.ticketStub} />
      </div>

      <SrBookingRules
        welcomeTitle={L.welcomeTitle}
        welcome={L.welcome}
        privacyBox={L.privacyBox}
        freeTitle={L.freeTitle}
        free={L.free}
        freeItem={L.freeItem}
        partners={L.partners}
        b2bEmail={MAIN_CONTACT.b2bEmail}
        remindersTitle={L.remindersTitle}
        reminders={L.reminders}
        checklistTitle={L.checklistTitle}
        checklist={L.checklist}
      />

      <SrMomentsStrip heading={L.momentsTitle} lead={L.momentsLead} photos={strip} />

      <SrBookingChannels
        title={L.helpTitle}
        labels={{ phone: L.phone, whatsappChat: L.whatsappChat, email: L.email, telegramSupport: L.telegramSupport, youtube: L.youtube, newWindow: L.newWindow }}
        webinar={{ lead: L.webinarLead, label: L.webinar, href: '/webinar' }}
      />
    </div>
  );
}
