// ============================================================================
// Component: components/silk-road/booking/SrBookMeeting.tsx
// /fa/book-meeting, website v2 only (spec 08). Server composition: JSON-LD
// (WebPage + BreadcrumbList; no Event/Reservation — we never see a booking),
// the sub-bar with the h1, the booking desk (workspace + side panel), the
// «after booking» ticket, the rules and the channels. The shell adds the
// CTA band and the footer.
//
// The booking is Google's appointment schedule in a click-to-load frame;
// our page collects nothing. Spec 19-1 extends this same page: the
// workspace takes `chooser` (a slot above the calendar) and `embedUrl`.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd } from '@/lib/fa/content';
import { MAIN_CONTACT } from '@/content/contact';
import { bookingLabels as L } from '@/content/fa/silk-road-labels';
import { ctaBand } from '@/content/fa/silk-road';
import { BOOKING_EMBED_URL, BOOKING_PAGE_URL } from '@/lib/silk-road/booking';
import SrDesk from '../SrDesk';
import SrBookingBar from './SrBookingBar';
import SrBookingWorkspace from './SrBookingWorkspace';
import SrBookingAside from './SrBookingAside';
import SrAfterBookingTicket from './SrAfterBookingTicket';
import SrBookingRules from './SrBookingRules';
import SrBookingChannels from './SrBookingChannels';

export default function SrBookMeeting({ title, description, image }: { title: string; description: string; image: string }) {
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

  return (
    <div className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink">
      <JsonLd data={ld} />
      <SrBookingBar title={L.h1} steps={L.steps} stepsLabel={L.stepsLabel} crumbs={[{ label: L.crumbHome, href: '/' }, { label: L.crumb }]} />

      <div className="px-4 pb-[38px] pt-7 md:px-[5.5%]">
        <div className="mx-auto max-w-sr-desk">
          <SrDesk
            ratio="booking"
            asideLabel={L.asideTitle}
            main={
              <SrBookingWorkspace
                title={L.workspaceTitle}
                embedUrl={BOOKING_EMBED_URL}
                pageUrl={BOOKING_PAGE_URL}
                telegramUrl={MAIN_CONTACT.telegram}
                whatsappUrl={MAIN_CONTACT.whatsapp}
                frameCopy={{
                  frameTitle: L.frameTitle,
                  open: L.open,
                  opening: L.opening,
                  tag: L.tag,
                  thirdParty: L.thirdParty,
                  slow: L.slow,
                  newTab: L.newTab,
                  newWindow: L.newWindow,
                  skipFrame: L.skipFrame,
                  telegram: L.telegram,
                }}
                clocks={{ zones: L.zones, label: L.clocksLabel, workingHours: L.workingHours, note: L.clockNote }}
                alternatives={L.alternatives}
                whatsappLabel={L.whatsapp}
              />
            }
            aside={
              <SrBookingAside
                title={L.asideTitle}
                lead={L.asideLead}
                list={L.asideList}
                photo={{ src: '/fa/img/contact.webp', alt: L.asideAlt }}
                foot={{ lead: L.asideFoot, label: ctaBand.primary.label, href: ctaBand.primary.href }}
              />
            }
          />
        </div>
      </div>

      <SrAfterBookingTicket sub={L.ticketSub} title={L.ticketTitle} meta={L.ticketMeta} notice={L.ticketNotice} stub={L.ticketStub} />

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

      <SrBookingChannels
        title={L.helpTitle}
        labels={{ phone: L.phone, whatsappChat: L.whatsappChat, email: L.email, telegramSupport: L.telegramSupport, youtube: L.youtube, newWindow: L.newWindow }}
        webinar={{ lead: L.webinarLead, label: L.webinar, href: '/webinar' }}
      />
    </div>
  );
}
