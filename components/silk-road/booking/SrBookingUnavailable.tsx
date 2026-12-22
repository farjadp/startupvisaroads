// ============================================================================
// Component: components/silk-road/booking/SrBookingUnavailable.tsx
// /fa/book-meeting when our own calendar cannot take a booking: own booking
// off in production (bridge not configured, BOOKING_DISABLED=1) or the
// bridge failing at run time. Replaces Google's appointment frame (15 Dec
// 2026): one clear message and two ways to reach us, Telegram @startupvisamentor
// and WhatsApp on the main number (content/contact.ts). Server-safe: the own
// flow passes it in as its fallback node.
// ============================================================================
import React from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { flow as FA_FLOW } from '@/content/fa/booking';
import { MAIN_CONTACT } from '@/content/contact';
import { GOLD, PRIMARY, STEP_H2, STEP_LEAD } from './own/ui';

type UnavailableCopy = { title: string; lead: string; telegram: string; whatsapp: string };

/** `copy`: the words (Persian by default); `ltr`: an English page (the Telegram glyph is not mirrored). */
export default function SrBookingUnavailable({ newWindow, copy = FA_FLOW.unavailable, ltr = false }: { newWindow: string; copy?: UnavailableCopy; ltr?: boolean }) {
  const C = { unavailable: copy };
  return (
    <section aria-labelledby="booking-unavailable" className="flex h-full flex-col items-start gap-5 px-[18px] py-8 sm:px-7 lg:px-9 lg:py-10">
      <div>
        <h2 id="booking-unavailable" className={STEP_H2}>
          {C.unavailable.title}
        </h2>
        <p className={STEP_LEAD}>{C.unavailable.lead}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={GOLD}>
          <Send aria-hidden="true" className={ltr ? 'size-4' : 'size-4 -scale-x-100'} />
          {C.unavailable.telegram}
          <bdi dir="ltr" className="font-bold">
            {MAIN_CONTACT.telegramHandle}
          </bdi>
          <span className="sr-only">{newWindow}</span>
        </a>
        <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
          <MessageCircle aria-hidden="true" className="size-4" />
          {C.unavailable.whatsapp}
          <span className="sr-only">{newWindow}</span>
        </a>
      </div>
    </section>
  );
}
