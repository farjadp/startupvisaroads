// ============================================================================
// Component: components/silk-road/SrCtaBand.tsx
// The gold call-to-action band above the footer on every v2 page. Copy:
// content/silk-road/shell.ts (Persian approved 13 Dec 2026; English from the
// live ContactCTA it replaces). The home-page swap below is Persian only.
// On the home page it takes the place of the old closing «گفت‌وگو کنیم»,
// which pointed at /contact — the second button keeps that path.
//
// With v2 on, the old inner-page contact box (components/ContactCTA.tsx) is
// not rendered, so its actions live here: the band's second button stands
// for its «رزرو جلسه‌ی رایگان» and goes to /book-meeting (template 08), and the contact row under the title carries
// its phone, WhatsApp, Telegram support and both emails, from the same
// source (content/contact.ts → MAIN_CONTACT). YouTube and the Telegram
// channel are in SrFooter.
//
// On the home page (/) the band gives way to the home's own closing band,
// SrHomeClosing (Farjad's review, 14 Dec 2026): book the free session or
// ask in Telegram. The English home does the same when its v2 template is on
// (siteV2TemplateFor('en', 'home')), with the English closing band. The phone, WhatsApp and emails of the row below stay one
// section up (the home's five channels) and in the footer.
// ============================================================================
import React from 'react';
import { ArrowLeft, ArrowRight, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { shellCopy, type ShellLocale } from '@/lib/i18n/ru/shell';
import { MAIN_CONTACT } from '@/content/contact';
import SrTrackedLink from './SrTrackedLink';
import SrUnlessHere from './SrUnlessHere';
import SrOnHome from './SrOnHome';
import SrHomeClosing from './home/SrHomeClosing';
import { siteV2TemplateFor } from '@/lib/silk-road/site-v2';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-mulberry-deep';

const rowLink = `inline-flex min-h-11 items-center gap-2 rounded-sm font-bold underline-offset-4 transition-colors duration-150 hover:underline ${focusRing}`;

// A page that closes with its own block (data-sr-no-band, e.g. SrArticleNextStep) hides this band.
export default function SrCtaBand({ locale = 'fa' }: { locale?: ShellLocale }) {
  const { ctaBand, ui, dir } = shellCopy(locale);
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const nudge = dir === 'rtl' ? 'motion-safe:group-hover:-translate-x-1' : 'motion-safe:group-hover:translate-x-1';
  const band = (
    <section aria-labelledby="sr-cta-band-title" className="[body:has([data-sr-no-band])_&]:hidden bg-sr-saffron px-[5.5%] pb-[52px] pt-20 font-sr text-[15px] leading-[1.85] text-sr-mulberry-deep">
      {/* Stitch .sr-closing-cta */}
      <div className="mx-auto flex max-w-[1180px] flex-col items-start gap-8 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div className="min-w-0">
          <h2 id="sr-cta-band-title" className="mb-[10px] text-[clamp(34px,4.4vw,56px)] font-black leading-[1.2]">
            {ctaBand.title}
          </h2>
          <ul aria-label={ui.contactRowLabel} className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-sr-mulberry">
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
          <SrUnlessHere href={ctaBand.primary.href}>
          <SrTrackedLink
            href={ctaBand.primary.href}
            area="cta"
            locale={locale}
            className={`group inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-sr-mulberry-deep px-7 py-3 text-[15px] font-black text-sr-parchment transition-colors duration-200 hover:bg-sr-mulberry ${focusRing}`}
            label={ctaBand.primary.label}
          >
            {ctaBand.primary.label}
            <Arrow aria-hidden="true" className={`h-4 w-4 transition-transform duration-150 ${nudge}`} />
          </SrTrackedLink>
          </SrUnlessHere>
          <SrUnlessHere href={ctaBand.secondary.href}>
          <SrTrackedLink
            href={ctaBand.secondary.href}
            area="cta"
            locale={locale}
            className={`inline-flex min-h-[52px] items-center justify-center rounded-full border-2 border-sr-mulberry-deep px-6 py-3 text-[15px] font-extrabold text-sr-mulberry-deep transition-colors duration-200 hover:bg-sr-mulberry-deep hover:text-sr-parchment ${focusRing}`}
          >
            {ctaBand.secondary.label}
          </SrTrackedLink>
          </SrUnlessHere>
        </div>
      </div>
    </section>
  );
  // The Persian home has its own closing band (SrHomeClosing); so has the English home once its v2 template is on.
  if (locale === 'fa') return <SrOnHome home={<SrHomeClosing />}>{band}</SrOnHome>;
  if (locale === 'ru') return siteV2TemplateFor('ru', 'home') ? <SrOnHome home={<SrHomeClosing locale="ru" />}>{band}</SrOnHome> : band;
  return siteV2TemplateFor(locale, 'home') ? <SrOnHome home={<SrHomeClosing locale="en" />}>{band}</SrOnHome> : band;
}
