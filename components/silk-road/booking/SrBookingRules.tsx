// ============================================================================
// Component: components/silk-road/booking/SrBookingRules.tsx
// Reminders, checklist and privacy (spec 08 §3 row 4): the live English
// booking page's welcome, free-session, reminders, checklist and privacy
// paragraphs, translated (silk-road-labels, awaiting approval). Nothing of
// the English page is dropped; the partners line keeps its own calendar.
// ============================================================================
import React from 'react';
import Checklist from '@/components/fa/motion/Checklist';
import SrTrackedLink from '../SrTrackedLink';

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export default function SrBookingRules({
  welcomeTitle,
  welcome,
  privacyBox,
  freeTitle,
  free,
  freeItem,
  partners,
  b2bEmail,
  remindersTitle,
  reminders,
  checklistTitle,
  checklist,
  lang = 'fa',
}: {
  welcomeTitle: string;
  welcome: string;
  privacyBox: string;
  freeTitle: string;
  free: string;
  freeItem: string;
  partners: { before: string; link: string; middle: string; after: string };
  b2bEmail: string;
  remindersTitle: string;
  reminders: readonly { k: string; v: string }[];
  checklistTitle: string;
  checklist: readonly string[];
  /** Checklist language (counter, reset) and its storage key. */
  lang?: 'fa' | 'en' | 'ru';
}) {
  return (
    <section aria-labelledby="booking-rules" className="bg-white px-4 py-20 md:px-[5.5%]">
      <div className="mx-auto grid max-w-sr-desk gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <div>
            <h2 id="booking-rules" className="text-[clamp(22px,2.2vw,28px)] font-black leading-[1.35] text-sr-mulberry">
              {welcomeTitle}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.9] text-sr-mulberry-ink">{welcome}</p>
            <p className="mt-4 rounded-sr-card border-s-4 border-sr-saffron bg-sr-blush-tint px-4 py-3 text-[14px] leading-[1.9] text-sr-mulberry-ink">{privacyBox}</p>
          </div>
          <div>
            <h3 className="text-[19px] font-black leading-[1.4] text-sr-mulberry">{freeTitle}</h3>
            <p className="mt-2 text-[15px] leading-[1.9] text-sr-mulberry-ink">{free}</p>
            <p className="mt-2 text-[14px] font-extrabold text-sr-mulberry">{freeItem}</p>
            <p className="mt-3 text-[14px] leading-[1.9] text-sr-mulberry-ink">
              {partners.before}
              <SrTrackedLink href="/partners" area="page" className={`font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                {partners.link}
              </SrTrackedLink>
              {partners.middle}
              <a href={`mailto:${b2bEmail}`} className={`font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                <bdi dir="ltr">{b2bEmail}</bdi>
              </a>
              {partners.after}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-8">
          <div>
            <h3 className="text-[19px] font-black leading-[1.4] text-sr-mulberry">{remindersTitle}</h3>
            <ul className="mt-3 flex flex-col gap-3">
              {reminders.map((r) => (
                <li key={r.k} className="text-[14.5px] leading-[1.9] text-sr-mulberry-ink">
                  <strong className="font-black text-sr-mulberry">{r.k}</strong> {r.v}
                </li>
              ))}
            </ul>
          </div>
          <div className="font-sr [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]">
            <Checklist list={{ title: checklistTitle, items: [...checklist] }} storageKey={`${lang}-book-meeting-checklist`} lang={lang} />
          </div>
        </div>
      </div>
    </section>
  );
}
