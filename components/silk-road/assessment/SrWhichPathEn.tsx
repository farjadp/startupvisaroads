// ============================================================================
// Component: components/silk-road/assessment/SrWhichPathEn.tsx
// /en/which-path in website v2 (siteV2TemplateFor('en', 'whichPath')).
//
// The Persian v2 template (SrWhichPath) is a route map built on Persian route
// data, atlas and widgets; none of it has an English source. So the English
// page keeps its own body — the seven-question assessment, the outcomes
// table, the booking band and the notice — in the Silk Road frame: inset
// masthead with the page's photo, the quiz on a white card (silk skin), the
// outcomes on white, the booking band in navy. Every word comes from
// app/[locale]/(public)/which-path/en-copy.ts (EN_PAGE), shared with the live
// body, and the JSON-LD is the live page's (whichPathEnJsonLd), so headings,
// text, links and structured data are the same in both designs.
// Server component; the quiz is the only client island.
// ============================================================================
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/routing';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import { MAIN_CONTACT } from '@/content/contact';
import WhichPathQuizEn from '@/app/[locale]/(public)/which-path/WhichPathQuizEn';
import { whichPathEnJsonLd } from '@/app/[locale]/(public)/which-path/WhichPathEn';
import { EN_PAGE as P, EN_RESULT, EN_UPDATED, OUTCOMES, enQuestions } from '@/app/[locale]/(public)/which-path/en-copy';
import SrMasthead from '../SrMasthead';
import { SR_LTR_LEADING } from '../ltr-leading';

const SECTION = 'scroll-mt-24 px-5 py-[52px] md:px-8 md:py-16 lg:px-[5.5%]';
const WRAP = 'mx-auto max-w-sr-programme';
const H2 = 'text-[clamp(26px,3vw,36px)] font-black leading-[1.3] text-sr-mulberry [text-wrap:balance]';
const EYEBROW = 'text-[13px] font-extrabold text-sr-gold-ink';
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';
const LINK = `inline-flex min-h-11 items-center gap-1.5 rounded-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:decoration-2 ${focusNavy}`;

export default function SrWhichPathEn() {
  return (
    <div className={`w-full overflow-x-clip bg-white font-sr text-sr-mulberry-ink ${SR_LTR_LEADING}`}>
      <JsonLd data={whichPathEnJsonLd()} />

      {/* 1. Masthead: crumbs, eyebrow, the h1 with its subline, lede, start, byline */}
      <SrMasthead
        variant="inset"
        mirror
        crumbs={[{ label: P.crumb.home, href: '/' }, { label: P.crumb.current }]}
        titleId="en-which-path-heading"
        eyebrow={P.eyebrow}
        title={
          <>
            {P.h1}
            <span className="mt-3 block max-w-[46ch] text-lg font-bold leading-snug text-white/90">{P.h1Sub}</span>
          </>
        }
        sub={P.lede}
        image={{ key: 'which-path', alt: P.heroImageAlt }}
        actions={{ primary: { label: P.start, href: '#assessment' } }}
        meta={
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-white/75">
            <span>
              {P.byline.by}
              <span className="font-bold text-white">{P.byline.author}</span>
            </span>
            <span>
              {P.byline.updated}
              <time dateTime={EN_UPDATED.iso} className="font-bold text-white">
                {EN_UPDATED.label}
              </time>
            </span>
            <span>{P.byline.sources}</span>
          </p>
        }
      />

      {/* 2. The assessment */}
      <section id="assessment" aria-label={P.assessmentLabel} className={`${SECTION} bg-sr-blush`}>
        <div className="mx-auto min-h-[60vh] max-w-sr-quiz rounded-sr-panel border border-sr-line-light bg-white p-6 shadow-sr-paper md:p-10">
          <WhichPathQuizEn skin="silk" />
        </div>
      </section>

      {/* 3. What it can recommend */}
      <section aria-labelledby="outcomes-h" className={`${SECTION} bg-white`}>
        <div className={WRAP}>
          <Reveal>
            <p className={EYEBROW}>{P.outcomes.eyebrow}</p>
            <h2 id="outcomes-h" className={`mt-2 ${H2}`}>
              {P.outcomes.heading}
            </h2>
            <p className="mt-3 max-w-[68ch] text-[15.5px] leading-[1.9] text-sr-mulberry-ink">{P.outcomes.intro}</p>
          </Reveal>
          <div className="mt-8 overflow-x-auto rounded-sr-card border border-sr-line-light">
            <table className="w-full min-w-[560px] border-collapse text-start text-sm">
              <caption className="border-b border-sr-line-light bg-sr-blush-tint px-4 py-3 text-start text-xs text-sr-ink-muted">{P.outcomes.caption}</caption>
              <thead>
                <tr className="bg-sr-mulberry text-white">
                  <th scope="col" className="px-4 py-3 text-start font-extrabold">
                    {P.outcomes.cols.result}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold">
                    {P.outcomes.cols.when}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold">
                    {P.outcomes.cols.guide}
                  </th>
                </tr>
              </thead>
              <tbody>
                {OUTCOMES.map((o) => {
                  const r = EN_RESULT[o.path];
                  return (
                    <tr key={o.path} className="border-t border-sr-line-light align-top transition-colors duration-200 hover:bg-sr-blush-tint">
                      <th scope="row" className="px-4 py-3 text-start font-extrabold text-sr-mulberry">
                        {r.title}
                      </th>
                      <td className="px-4 py-3 text-sr-mulberry-ink">{o.when}</td>
                      <td className="px-4 py-2">
                        <Link href={r.href} className={LINK}>
                          {r.guide}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div className="rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-6">
              <h3 className="text-xl font-black text-sr-mulberry">{P.outcomes.questions}</h3>
              <ol className="mt-3 grid list-decimal gap-1.5 ps-5 text-[15px] text-sr-mulberry-ink marker:font-bold marker:text-sr-gold-ink">
                {enQuestions.map((q) => (
                  <li key={q.id}>{q.title}</li>
                ))}
              </ol>
            </div>
            <div className="rounded-sr-card border border-sr-line-light bg-white p-6">
              <h3 className="text-xl font-black text-sr-mulberry">{P.outcomes.crs.heading}</h3>
              <p className="mt-3 text-[15px] leading-[1.9] text-sr-mulberry-ink">{P.outcomes.crs.body}</p>
              <Link href="/tools" className={`mt-3 text-sm ${LINK}`}>
                {P.outcomes.crs.link} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Talk it through (navy; the shell's gold band follows the notice) */}
      <section aria-labelledby="book-h" className={`${SECTION} bg-sr-mulberry text-white`}>
        <div className={`${WRAP} grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center`}>
          <Reveal>
            <p className="text-[13px] font-extrabold text-sr-saffron-soft">{P.book.eyebrow}</p>
            <h2 id="book-h" className="mt-2 text-[clamp(28px,3.4vw,40px)] font-black leading-[1.25] text-white [text-wrap:balance]">
              {P.book.heading}
            </h2>
            <p className="mt-3 max-w-[52ch] text-base leading-[1.9] text-white/85">{P.book.body}</p>
            <Link
              href="/book-meeting"
              className={`mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-sr-saffron px-6 text-sm font-black text-sr-mulberry-deep transition-[background-color,transform] duration-150 hover:bg-sr-saffron-soft motion-safe:hover:-translate-y-px ${focusGold}`}
            >
              {P.book.cta} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
          <address className="grid gap-1 border-t border-white/20 pt-6 text-sm not-italic text-white/85 md:border-s md:border-t-0 md:ps-8 md:pt-0">
            <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center rounded-sm text-white/85 hover:text-sr-saffron ${focusGold}`}>
              {P.book.telegram}
              {MAIN_CONTACT.telegramHandle}
            </a>
            <a href={MAIN_CONTACT.tel} className={`inline-flex min-h-11 items-center rounded-sm tabular-nums text-white/85 hover:text-sr-saffron ${focusGold}`}>
              {P.book.phone}
              {MAIN_CONTACT.phone}
            </a>
            <a href={`mailto:${MAIN_CONTACT.email}`} className={`inline-flex min-h-11 items-center rounded-sm text-white/85 hover:text-sr-saffron ${focusGold}`}>
              {MAIN_CONTACT.email}
            </a>
          </address>
        </div>
      </section>

      {/* 5. Notice */}
      <section className="border-t border-sr-line-light bg-sr-blush-tint px-5 py-8 md:px-8 lg:px-[5.5%]">
        <p className="mx-auto max-w-4xl text-xs leading-[1.8] text-sr-ink-muted">
          <strong className="text-sr-mulberry">{P.notice.label}</strong>
          {P.notice.before}
          {EN_UPDATED.label}
          {P.notice.after}
        </p>
      </section>
    </div>
  );
}
