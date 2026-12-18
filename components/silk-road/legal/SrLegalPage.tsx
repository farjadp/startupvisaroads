// ============================================================================
// Component: components/silk-road/legal/SrLegalPage.tsx
// Template 24, /fa/privacy and /fa/terms (spec 24). Ice hero with the dates
// and the navy boundary card (entity line + legal-reviewed disclaimer from
// content/partners.ts), then the dossier sheet: the document on one white
// panel, numbered clauses, a status bar with version, dates, review state and
// the English twin; beside it the side card (documents, clause list, print).
// Text comes from content/fa/legal.ts and is rendered as stored.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import { faDate } from '@/lib/fa/format';
import { legalJsonLd, tocItems, type LegalDoc } from '@/lib/silk-road/legal';
import { LEGAL_DISCLAIMER_FA } from '@/content/fa/legal';
import SrIceHero from '../SrIceHero';
import SrBoundaryCard from '../SrBoundaryCard';
import SrLegalText from './SrLegalText';
import SrDateStamp from '../journal/SrDateStamp';
import SrArticleToc from '../journal/SrArticleToc';
import { goldPill, outlinePill, textLink } from '../buttons';
import SrLegalSection from './SrLegalSection';
import SrLegalDocNav from './SrLegalDocNav';
import SrPrintButton from './SrPrintButton';

const SIDE_TITLE = 'text-[15px] font-black text-sr-mulberry';

export default function SrLegalPage({ doc }: { doc: LegalDoc }) {
  const toc = tocItems(doc);
  const updated = faDate(doc.updated);
  const effective = faDate(doc.effective);
  return (
    <>
      <JsonLd data={legalJsonLd(doc)} />
      <SrIceHero
        crumbs={[{ label: 'خانه', href: '/' }, { label: doc.short }]}
        badge={<span className="inline-block rounded-full bg-sr-blush px-3 py-1 text-xs font-extrabold text-sr-gold-ink">سند حقوقی</span>}
        title={doc.title}
        titleId="legal-title"
        lead={doc.intro.map((p) => (
          <p key={p}>
            <SrLegalText text={p} />
          </p>
        ))}
        meta={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              آخرین به‌روزرسانی <SrDateStamp date={updated} iso={doc.updated} className="ms-1" />
            </span>
            <span>تاریخ اجرا {effective}</span>
            <span>نسخه‌ی {doc.version}</span>
          </span>
        }
        aside={
          <SrBoundaryCard
            id="legal-boundary"
            kicker="VisaRoads Inc. · زیرمجموعه‌ی آشاوید · انتاریو، کانادا"
            title="حدود کار ما"
            body={LEGAL_DISCLAIMER_FA}
            headingLevel="p"
            className="print:hidden"
          />
        }
      />

      <div className="bg-white px-4 pb-10 pt-8 md:px-[5.5%] md:pt-9">
        <div className="mx-auto grid max-w-sr-page grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.68fr)]">
          {/* Below lg the switcher and the clause list sit above the document. */}
          <div className="flex flex-col gap-3 lg:hidden print:hidden">
            <SrLegalDocNav current={doc.key} />
            <SrArticleToc items={toc} mode="fold" />
          </div>

          {/* Printed before it scrolled into view, the panel must not print faded. */}
          <Reveal className="print:!opacity-100 print:![transform:none] print:![filter:none]">
            <article
              id="article-body"
              aria-labelledby="legal-title"
              className="flex flex-col gap-7 rounded-[14px] border border-sr-line-light bg-white px-[18px] py-6 shadow-sr-paper md:rounded-sr-ticket md:px-[30px] md:py-7 print:border-0 print:p-0 print:shadow-none"
            >
              <p className="border-b-2 border-sr-mulberry pb-4 text-[13px] font-extrabold text-sr-gold-ink">
                {doc.title} · <bdi dir="ltr">VisaRoads Inc.</bdi>
              </p>
              {doc.sections.map((s) => (
                <SrLegalSection key={s.id} section={s} />
              ))}
              <footer className="flex flex-col gap-2 rounded-sr-row border border-sr-line-light bg-sr-blush-tint px-4 py-3 text-[12.5px] font-extrabold leading-[1.9] text-sr-ink-muted">
                <p>
                  <span className="text-sr-mulberry">نسخه‌ی {doc.version}</span> · تاریخ اجرا{' '}
                  <time dateTime={doc.effective}>{effective}</time> · آخرین به‌روزرسانی <time dateTime={doc.updated}>{updated}</time>
                </p>
                <p>{doc.reviewedBy ? `بازبینی حقوقی: ${doc.reviewedBy}` : 'این متن هنوز بازبینی نهایی وکیل را نگذرانده است؛ پس از بازبینی، نسخه و تاریخ این بخش به‌روز می‌شود.'}</p>
                <p className="print:hidden">
                  <a href={doc.enTwin} hrefLang="en" lang="en" className={`${textLink} min-h-0 text-[12.5px]`}>
                    English version
                  </a>
                </p>
              </footer>
            </article>
          </Reveal>

          <aside aria-label="اسناد و فهرست بندها" className="hidden lg:block print:hidden">
            <div className="sticky top-28 flex max-h-[calc(100vh-8rem)] flex-col [&_ol]:max-h-[calc(100dvh-580px)] gap-[18px] overflow-y-auto rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-5">
              <h2 className={SIDE_TITLE}>اسناد</h2>
              <SrLegalDocNav current={doc.key} />
              <h2 className={SIDE_TITLE}>فهرست بندها</h2>
              <SrArticleToc items={toc} mode="rail" />
              <SrPrintButton label="چاپ یا ذخیره به‌صورت PDF" />
              <p className="text-[13px] leading-[1.8] text-sr-ink-muted">
                پرسش درباره‌ی حریم خصوصی:{' '}
                <a href="mailto:privacy@visaroads.com" className="font-extrabold text-sr-gold-ink underline underline-offset-4">
                  <bdi dir="ltr">privacy@visaroads.com</bdi>
                </a>
              </p>
            </div>
          </aside>
        </div>
      </div>

      <section aria-labelledby="legal-closing" className="border-t border-sr-line-light bg-sr-blush-tint px-4 py-10 md:px-[5.5%] print:hidden">
        <div className="mx-auto flex max-w-sr-page flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <h2 id="legal-closing" className="text-[22px] font-black leading-[1.5] text-sr-mulberry md:text-[26px]">
            در خواندن این سند پرسشی دارید؟
          </h2>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/contact" className={goldPill}>
              تماس با ما
            </Link>
            <Link href="/faq" className={outlinePill}>
              پرسش‌های متداول
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
