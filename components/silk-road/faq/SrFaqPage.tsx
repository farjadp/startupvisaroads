// ============================================================================
// Component: components/silk-road/faq/SrFaqPage.tsx
// /fa/faq in v2, template 23 (spec 23). Ice hero with the live eyebrow, h1,
// lead and Telegram action, the review date and the quiz echo; the boundary
// card; the navigator and the 45 live questions (SrFaqBrowser); the start
// card, the live Telegram/WhatsApp lines and the boundary note in a sticky
// aside; the live closing heading and links in a light band.
// JSON-LD: the live WebPage and BreadcrumbList, and an FAQPage of what the
// page shows minus the six a programme page already marks up (spec 23 Q1).
// ============================================================================
import React from 'react';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import QuizEcho from '@/components/fa/QuizEcho';
import ScrollProgress from '@/components/fa/motion/ScrollProgress';
import Reveal from '@/components/fa/motion/Reveal';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd, faWebPageJsonLd, type FaPage } from '@/lib/fa/content';
import { faDate } from '@/lib/fa/format';
import { hubGroups, hubSchemaFaqs } from '@/lib/silk-road/faq-hub';
import { TELEGRAM_URL, CONTACT } from '@/content/fa/home';
import { faqV2Labels as L } from '@/content/fa/faq-v2';
import SrIceHero from '../SrIceHero';
import SrBoundaryCard from '../SrBoundaryCard';
import { goldPill, outlinePill } from '../buttons';
import SrFaqBrowser from './SrFaqBrowser';

const NEW_TAB = <span className="sr-only">{L.newTab}</span>;
const ROW =
  'flex min-h-11 items-center justify-between gap-3 rounded-sr-row border border-sr-line-light bg-white px-3.5 py-3 text-[13.5px] font-extrabold text-sr-mulberry transition-colors hover:border-sr-gold-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export default function SrFaqPage({ page }: { page: FaPage }) {
  const groups = hubGroups(page);
  const trail = [{ name: 'سؤالات متداول', path: page.path }];
  return (
    <div className="bg-white font-sr text-sr-mulberry-ink">
      <ScrollProgress />
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(hubSchemaFaqs(groups)), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />
      <SrIceHero
        crumbs={[{ label: 'خانه', href: '/' }, { label: 'سؤالات متداول' }]}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">{page.hero.eyebrow}</p>}
        title={page.hero.headline}
        titleId="fq-title"
        lead={<p>{page.hero.sub}</p>}
        meta={
          <div className="flex flex-col gap-3">
            {page.updated && (
              <p>
                {L.reviewed} <time dateTime={page.updated}>{faDate(page.updated)}</time>
              </p>
            )}
            <QuizEcho pagePath={page.path} variant="light" />
          </div>
        }
        actions={
          page.hero.cta && (
            <a href={page.hero.cta.href} target="_blank" rel="noopener noreferrer" className={outlinePill}>
              <Send aria-hidden="true" className="h-4 w-4 -scale-x-100" />
              {page.hero.cta.label}
              {NEW_TAB}
            </a>
          )
        }
        aside={<SrBoundaryCard id="fq-boundary" headingLevel="p" kicker={L.boundaryKicker} title={L.boundaryTitle} />}
      />

      <div className="px-4 pb-10 pt-7 md:px-[5.5%]">
        <div className="mx-auto grid max-w-sr-page items-start gap-7 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.68fr)]">
          <div className="min-w-0">
            <SrFaqBrowser groups={groups} telegram={TELEGRAM_URL} base={`${SITE_URL}/fa${page.path}`} />
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-28 print:hidden">
            <Reveal as="section" className="rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-[22px]">
              <h2 className="text-[18.5px] font-black text-sr-mulberry">{L.startTitle}</h2>
              <ul className="mt-3.5 flex flex-col gap-2.5">
                {L.start.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className={ROW}>
                      {s.label}
                      <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 text-sr-gold-ink" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-col gap-1 border-t border-sr-line-light pt-3 text-[13.5px]">
                <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-extrabold text-sr-mulberry hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-mulberry">
                  <Send aria-hidden="true" className="h-4 w-4 -scale-x-100" />
                  {L.askTelegram}
                  {NEW_TAB}
                </a>
                <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-sr-ink-muted hover:text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-mulberry">
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  <bdi dir="ltr">{CONTACT.whatsappNumber}</bdi>
                  {NEW_TAB}
                </a>
              </div>
            </Reveal>
            <p className="rounded-sr-card border border-s-[3px] border-sr-line-light border-s-sr-gold-dark bg-white px-[18px] py-4 text-[13px] font-semibold leading-[1.8] text-sr-ink-muted">{L.boundaryNote}</p>
          </aside>
        </div>
      </div>

      <section aria-labelledby="fq-closing" className="px-4 pb-10 md:px-[5.5%] print:hidden">
        <div className="mx-auto flex max-w-sr-page flex-col gap-4 rounded-sr-panel bg-sr-blush px-[26px] py-6 md:flex-row md:items-center md:justify-between">
          <h2 id="fq-closing" className="text-[19px] font-black text-sr-mulberry">
            {L.closingTitle}
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {page.closing.map((c, i) =>
              /^https?:/.test(c.href) ? (
                <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className={outlinePill}>
                  {c.label}
                  {NEW_TAB}
                </a>
              ) : (
                <Link key={c.href} href={c.href} className={i === 0 ? goldPill : outlinePill}>
                  {c.label}
                </Link>
              ),
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
