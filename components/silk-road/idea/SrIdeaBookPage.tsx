// ============================================================================
// Component: components/silk-road/idea/SrIdeaBookPage.tsx
// /fa/idea-assessment/book: what this booking is (and is not) for, the four
// steps (SrIdeaBooking), and what happens in the session.
// ============================================================================
import React from 'react';
import { MAIN_CONTACT } from '@/content/contact';
import { bookingMode, ideaRules, retentionMonths } from '@/lib/booking/config';
import { flow } from '@/content/fa/booking';
import { ideaPage, IDEA_PATH } from '@/content/fa/idea-assessment';
import { ideaBooking } from '@/content/fa/idea-booking';
import { cancelBookingAction, checkIdeaCodeAction, createIdeaBookingAction, viewBookingAction } from '@/app/[locale]/(public)/book-meeting/actions';
import SrBookingUnavailable from '../booking/SrBookingUnavailable';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';
import { textLink } from '../buttons';
import SrIdeaBooking from './SrIdeaBooking';

const crumb = 'inline-flex min-h-11 items-center rounded-sm hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-saffron';

export default function SrIdeaBookPage() {
  const c = ideaBooking;
  const unavailable = <SrBookingUnavailable newWindow={ideaPage.newWindow} />;
  return (
    <div className="overflow-x-clip bg-sr-blush font-sr text-sr-ink">
      <header className="bg-sr-mulberry-deep px-5 pb-10 pt-8 text-white md:px-[5.5%]">
        <div className="mx-auto max-w-sr-wide">
          <nav aria-label="breadcrumb" className="text-[13px] font-bold text-sr-saffron-soft">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <SrTrackedLink href="/" area="page" className={crumb}>
                  خانه
                </SrTrackedLink>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <SrTrackedLink href={IDEA_PATH} area="page" className={crumb}>
                  {ideaPage.crumb}
                </SrTrackedLink>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                {c.crumb}
              </li>
            </ol>
          </nav>
          <h1 className="mt-4 text-[clamp(30px,3.6vw,44px)] font-black leading-[1.4]">{c.title}</h1>
          <p className="mt-3 max-w-[70ch] text-[17px] leading-[1.95] text-white/85">
            <strong className="font-extrabold text-white">{c.scope.title}.</strong> {c.scope.body}{' '}
            <SrTrackedLink href="/book-meeting" area="page" className="rounded-sm font-extrabold text-sr-saffron-soft underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-saffron">
              {c.scope.link}
            </SrTrackedLink>
          </p>
        </div>
      </header>

      <div className="px-4 py-8 md:px-[5.5%] md:py-12">
        <div className="mx-auto grid max-w-sr-wide items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 lg:[html[data-own-booking=done]_&]:grid-cols-1">
          <div className="min-h-[560px] rounded-sr-panel bg-white shadow-sr-panel">
            <noscript>
              <p className="p-6 leading-[1.9]">
                {flow.noscript}{' '}
                <a href={MAIN_CONTACT.telegram} className={textLink}>
                  تلگرام
                </a>
              </p>
            </noscript>
            {bookingMode() === 'off' ? (
              unavailable
            ) : (
              <SrIdeaBooking
                businessZone={ideaRules().zone}
                retentionMonths={retentionMonths()}
                privacyHref="/fa/privacy"
                telegramUrl={MAIN_CONTACT.telegram}
                fallback={unavailable}
                create={createIdeaBookingAction}
                checkCode={checkIdeaCodeAction}
                view={viewBookingAction}
                cancel={cancelBookingAction}
              />
            )}
          </div>
          <aside className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
            {[
              { title: c.aside.title, list: c.aside.list },
              { title: c.aside.factsTitle, list: c.aside.facts },
            ].map((b) => (
              <div key={b.title}>
                <h2 className="border-b-2 border-sr-mulberry pb-2 text-lg font-black text-sr-mulberry">{b.title}</h2>
                <ul>
                  {b.list.map((x) => (
                    <li key={x} className="border-b border-sr-mulberry/15 py-3 text-[15px] leading-[1.9]">
                      <SrLatin text={x} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
