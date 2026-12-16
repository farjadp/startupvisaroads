// ============================================================================
// Component: components/silk-road/company-en/SrEnBands.tsx
// Three bands the live English company pages share, in Silk Road dress with
// their words unchanged:
//  · SrPartnerBandEn — components/partners/PartnerBand (services, mentorship)
//  · SrBookingCtaEn  — components/BookingCTA (services, mentorship, contact)
//  · SrClosingEn     — the closing call each page ends with (h2, line, links)
// ============================================================================
import React from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import { goldPill, outlinePill } from '../buttons';

const BAND = 'px-4 md:px-[5.5%]';

export function SrPartnerBandEn() {
  return (
    <section className={`border-t border-sr-line-light bg-sr-blush-tint py-8 ${BAND}`}>
      <div className="mx-auto flex max-w-sr-wide flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-base leading-[1.8] text-sr-ink md:text-lg">
          <span className="font-extrabold text-sr-mulberry">RCIC or immigration lawyer?</span> You keep the client and the legal file; we build the
          business side of their startup case.
        </p>
        <Link href="/partners" className={`${outlinePill} shrink-0`}>
          The partner programme
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

export function SrBookingCtaEn() {
  return (
    <section aria-labelledby="sr-booking-cta" className={`bg-sr-mulberry-deep py-14 text-white lg:py-16 ${BAND}`}>
      <div className="mx-auto flex max-w-sr-wide flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-[12.5px] font-extrabold text-sr-saffron">
            <span aria-hidden="true" className="size-2 rounded-full bg-sr-saffron motion-safe:animate-pulse" />
            Strategy Session
          </p>
          <h2 id="sr-booking-cta" className="mt-3 text-[30px] font-black leading-[1.15] md:text-[44px]">
            STOP GUESSING. <br />
            <span className="text-sr-saffron-soft">START BUILDING.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-[1.8] text-sr-blush md:text-lg">
            Get a clear, actionable roadmap for your startup visa or immigration journey. Book a strategic 1-on-1 consultation directly via Google
            Meet.
          </p>
        </div>
        <Link href="/book-meeting" className={`${goldPill} shrink-0 focus-visible:outline-sr-saffron`}>
          <Calendar aria-hidden="true" className="h-5 w-5" />
          Book a Google Meet
        </Link>
      </div>
    </section>
  );
}

type ClosingLink = { href: string; label: string };

export function SrClosingEn({ id, title, body, primary, secondary }: { id: string; title: string; body: string; primary: ClosingLink; secondary?: ClosingLink }) {
  return (
    <section aria-labelledby={id} className={`bg-white py-12 lg:py-14 ${BAND}`}>
      <Reveal className="mx-auto flex max-w-sr-wide flex-wrap items-center justify-between gap-[18px] rounded-sr-ticket border border-sr-line-light bg-sr-blush px-6 py-7 md:px-9">
        <div className="max-w-2xl">
          <h2 id={id} className="text-[22px] font-black leading-[1.5] text-sr-mulberry md:text-[26px]">
            {title}
          </h2>
          <p className="mt-1 text-[15px] leading-[1.9] text-sr-ink">{body}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href={primary.href} className={goldPill}>
            {primary.label}
          </Link>
          {secondary && (
            <Link href={secondary.href} className={outlinePill}>
              {secondary.label}
            </Link>
          )}
        </div>
      </Reveal>
    </section>
  );
}
