// ============================================================================
// Component: components/silk-road/cases/SrCaseView.tsx
// Template 14 (spec 14): one court case read as a file. Navy hero with the
// crumb ending in the citation, the kicker «رأی دادگاه · مسیر · کانادا», the
// title, the one-line takeaway with its ¶ chip, the outcome note (the line
// that stops «پذیرفته شد» being read as a visa), the official-decision button
// and a docket slip. Then the story on a dotted rail (same sections, same
// h2 texts and ids as live), the lessons and the questions stacked on one
// gold-headed paper (decision 14 Dec: no tabs), related cases on the same
// route, and the source box with the fixed disclaimer.
//
// Every sentence is a claim with its ¶ chip; quotes stay behind the chip.
// No photo, no party name (anonymity, 14 §5g). Server component.
// ============================================================================
import React from 'react';
import Link from 'next/link';
import type { CaseListItem, PublicCase, PublicClaim } from '@/lib/case-studies/public';
import { claimChunks, sectionsFor } from '@/lib/case-studies/sections';
import { COPY, DISCLAIMER_A, DISCLAIMER_B, courtDate, routeGuide, type Lang } from '@/components/case-studies/copy';
import { OutcomeMark } from '@/components/case-studies/Marks';
import ParaChip from '@/components/case-studies/ParaChip';
import { toPersianDigits } from '@/lib/fa/format';
import Reveal from '@/components/fa/motion/Reveal';
import SrDocketMark from './SrDocketMark';
import SrCaseCard from './SrCaseCard';
import SrStamp from '../SrStamp';
import SrLatin from '../guide/SrLatin';
import { caseWordsFor, routeLabelFor } from './words';
import { focusGold, focusNavy } from '../journal/ui';

const num = (n: number, lang: Lang = 'fa') => (lang === 'en' ? String(n).padStart(2, '0') : toPersianDigits(String(n).padStart(2, '0')));

function Chip({ claim, c, look }: { claim: PublicClaim; c: PublicCase; look: 'silk' | 'silk-navy' }) {
  if (c.type !== 'FC_DECISION' || !claim.quote) return null;
  const t = COPY[c.locale];
  // The live English page shows no "original language" line: the quote is already in English.
  if (c.locale === 'en') {
    if (claim.source === 'judgment') return <ParaChip look={look} label={t.judgmentLabel} ariaLabel={t.judgmentAria} heading={t.judgmentHeading(c.citation)} quote={claim.quote} />;
    if (!claim.paras.length) return null;
    return <ParaChip look={look} label={t.paraLabel(claim.paras)} ariaLabel={t.paraAria(claim.paras)} heading={t.quoteHeading(claim.paras, c.citation)} quote={claim.quote} />;
  }
  if (claim.source === 'judgment')
    return <ParaChip look={look} label={t.judgmentLabel} ariaLabel={t.judgmentAria} heading={t.judgmentHeading(c.citation)} quote={claim.quote} originalLabel={t.quoteLang} />;
  if (!claim.paras.length) return null;
  return <ParaChip look={look} label={t.paraLabel(claim.paras)} ariaLabel={t.paraAria(claim.paras)} heading={t.quoteHeading(claim.paras, c.citation)} quote={claim.quote} originalLabel={t.quoteLang} />;
}

/** A section h2 with its number inside (live text «۰۱ماجرا»); the rail coin sits beside it, outside the heading. */
function StopHeading({ n, title, id, lang = 'fa' }: { n: number; title: string; id: string; lang?: Lang }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute -start-11 top-0.5 grid size-8 place-items-center rounded-full border-2 border-sr-saffron bg-sr-mulberry text-[13px] font-black text-sr-saffron md:-start-[54px] md:size-10 md:text-sm"
      >
        {num(n, lang)}
      </span>
      <h2 id={id} className="mb-3.5 scroll-mt-28 text-[20px] font-black leading-[1.4] text-sr-mulberry md:text-[23px]">
        <small className="sr-only">{num(n, lang)}</small>
        {title}
      </h2>
    </div>
  );
}

const btnBase = 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-[13.5px] transition-colors duration-150 sm:w-auto';
const externalMark = (lang: Lang) => (
  <>
    <span aria-hidden="true"> {COPY[lang].externalArrow}</span>
    <span className="sr-only">{lang === 'en' ? ' (opens in a new tab)' : ' (در پنجره‌ی تازه)'}</span>
  </>
);

/**
 * `c.locale === 'en'`: the English case page (siteV2TemplateFor('en',
 * 'cases')). The live English words (COPY.en), the live English court name
 * and official-decision link text, English dates and digits, /en links. Left
 * out in English: the paper's Persian source line (no English source; the
 * decision date stays) and the related row (its heading is new). Persian is
 * unchanged.
 */
export default function SrCaseView({ c, related }: { c: PublicCase; related: CaseListItem[] }) {
  const lang: Lang = c.locale === 'en' ? 'en' : 'fa';
  const en = lang === 'en';
  const loc = lang;
  const t = COPY[lang];
  const caseWords = caseWordsFor(lang);
  const external = externalMark(lang);
  const routeLabelFa = (route: string) => routeLabelFor(route, lang);
  const court = c.type === 'FC_DECISION';
  const sections = sectionsFor(c, lang).filter((s) => s.claims.length > 0);
  const oneLineClaim = court ? c.claims.find((x) => x.kind === 'holding') : undefined;
  const guide = routeGuide(c.route, lang);
  const dateIso = c.decisionDate ? c.decisionDate.toISOString().slice(0, 10) : null;
  const note = court && c.outcome ? t.outcomeNote[c.outcome] : '';
  const lessonsN = sections.length + 1;
  const faqN = sections.length + (c.lessons.length ? 2 : 1);
  const jump = c.lessons.length ? { href: '#cs-lessons', label: caseWords.toLessons } : c.faq.length ? { href: '#cs-faq', label: caseWords.toFaq } : null;
  const lastCrumb = court && c.citation ? <bdi dir="ltr">{c.citation}</bdi> : t.clientBadge;

  return (
    <>
      {c.sample && (
        <p role="note" className="bg-sr-blush-tint px-[5.5%] py-2 text-center text-[13px] text-sr-ink">
          <strong className="font-extrabold">{t.sampleTitle}.</strong> {t.sampleBody}
        </p>
      )}

      {/* 1. Hero */}
      <section aria-labelledby="cs-title" className="border-b border-sr-saffron/30 bg-sr-mulberry px-[5.5%] py-7 text-white md:py-10">
        <div className="mx-auto grid max-w-sr-wide gap-8 lg:min-h-[280px] lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)] lg:items-center lg:gap-12">
          <div className="flex min-w-0 max-w-[660px] flex-col gap-3">
            <nav aria-label={en ? 'Breadcrumb' : 'مسیر صفحه'} className="text-[13px] font-bold text-sr-saffron-soft">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href={`/${loc}`} className={`-mx-2 -my-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm px-2 py-3 hover:text-white hover:underline ${focusGold}`}>
                    {caseWords.home}
                  </Link>
                </li>
                <li aria-hidden="true" className="opacity-55">
                  /
                </li>
                <li>
                  <Link href={`/${loc}/case-studies`} className={`-mx-2 -my-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm px-2 py-3 hover:text-white hover:underline ${focusGold}`}>
                    {caseWords.crumb}
                  </Link>
                </li>
                <li aria-hidden="true" className="opacity-55">
                  /
                </li>
                <li>
                  <span aria-current="page" className="font-sr-num text-white">
                    {lastCrumb}
                  </span>
                </li>
              </ol>
            </nav>
            <p className="self-start rounded-full border border-sr-saffron/45 bg-sr-saffron/[0.18] px-3 py-1 text-[12.5px] font-extrabold text-sr-saffron-soft">
              {court ? t.courtBadge : t.clientBadge} · {routeLabelFa(c.route)} · {t.canada}
            </p>
            <h1 id="cs-title" className="max-w-[26ch] text-balance text-[28px] font-black leading-[1.3] md:text-[clamp(30px,3.2vw,42px)] md:leading-[1.25]">
              <SrLatin text={c.title} locale={loc} />
            </h1>
            {c.keyTakeaway && (
              <p className="max-w-[52ch] text-base font-medium leading-[1.85] text-sr-mist md:text-[17px]">
                <span className="sr-only">{t.inOneLine}: </span>
                <SrLatin text={c.keyTakeaway} locale={loc} />
                {oneLineClaim && <Chip claim={oneLineClaim} c={c} look="silk-navy" />}
              </p>
            )}
            {note && (
              <p role="note" className="rounded-sr-row border-s-[3px] border-sr-saffron bg-sr-mulberry-deep/[0.72] px-3.5 py-2.5 text-[13px] font-bold leading-[1.8] text-sr-saffron-soft">
                {note}
              </p>
            )}
            {(c.officialUrl || jump) && (
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {court && c.officialUrl && (
                  <a
                    href={c.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer external"
                    data-track="case_official"
                    className={`${btnBase} bg-sr-saffron font-black text-sr-mulberry-deep hover:bg-sr-saffron-soft ${focusGold}`}
                  >
                    {t.readOfficial}
                    {external}
                  </a>
                )}
                {jump && (
                  <a href={jump.href} className={`${btnBase} border-[1.5px] border-white/40 font-extrabold text-white hover:bg-white/10 ${focusGold}`}>
                    {jump.label}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Docket slip: the live «خلاصه پرونده» aside, not sticky. */}
          <aside id="cs-slip" aria-label={t.caseSheet} className="relative min-w-0 motion-safe:animate-sr-rise motion-safe:[animation-delay:150ms]">
            <span aria-hidden="true" className="ms-5 inline-block rounded-t-sr-tab border border-b-0 border-white/[0.18] bg-white/[0.1] px-3 py-1 text-[11.5px] font-extrabold text-sr-saffron-soft">
              {t.caseSheet}
            </span>
            <div className="rounded-sr-panel border border-white/[0.18] bg-white/[0.06] p-5">
              {court && <SrDocketMark id="cs-slip-docket" citation={c.citation} decisionDate={null} outcome={c.outcome} size="slip" {...(en ? { lang } : {})} />}
              <dl className="mt-2 grid gap-3 text-[13.5px]">
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="sr-only">{t.route}</dt>
                  <dd className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/25 px-3 py-0.5 font-bold">{routeLabelFa(c.route)}</span>
                    <span className="rounded-full border border-white/25 px-3 py-0.5 font-bold">{t.canada}</span>
                  </dd>
                </div>
                {c.decisionDate && dateIso && (
                  <div className="flex flex-wrap items-center gap-3">
                    <dt className="font-bold text-sr-saffron-soft">{t.decided}</dt>
                    <dd>
                      <SrStamp small press>
                        {courtDate(c.decisionDate, lang)}
                      </SrStamp>
                      <time dateTime={dateIso} className="sr-only">
                        {courtDate(c.decisionDate, lang)}
                      </time>
                    </dd>
                  </div>
                )}
                {court && c.outcome && (
                  <div>
                    <dt className="font-bold text-sr-saffron-soft">{t.outcome}</dt>
                    <dd className="mt-1">
                      <OutcomeMark outcome={c.outcome} lang={lang} className="text-base text-white" />
                      <p className="mt-1 leading-[1.75] text-sr-mist">
                        <SrLatin text={t.outcomeLine[c.outcome]} locale={loc} />
                      </p>
                    </dd>
                  </div>
                )}
                {court && c.certifiedQuestion && (
                  <div>
                    <dt className="font-bold text-sr-saffron-soft">{t.certifiedQuestion}</dt>
                    <dd className="mt-1 text-[13px] leading-[1.75] text-sr-mist">{t.certifiedNote}</dd>
                  </div>
                )}
                {court && c.officialUrl && (
                  <div className="border-t border-white/15 pt-3 text-[12.5px] text-sr-mist">
                    <dt className="sr-only">{t.source}</dt>
                    <dd>
                      <bdi dir="ltr" className="font-sr-num">
                        decisions.fct-cf.gc.ca
                      </bdi>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. Story on the dotted rail */}
      {sections.length > 0 && (
        <div className="bg-white px-[5.5%] pb-11 pt-10 md:pt-[52px]">
          <div className="relative mx-auto max-w-sr-case ps-11 md:ps-[54px]">
            <span
              aria-hidden="true"
              className="absolute inset-y-3 start-[15px] w-0.5 origin-top bg-[radial-gradient(circle,theme(colors.sr.saffron)_1.5px,transparent_1.6px)] bg-[length:2px_10px] bg-repeat-y motion-safe:animate-sr-route-y md:start-[19px]"
            />
            <div className="flex flex-col gap-10 md:gap-12">
              {sections.map((s, i) => (
                <section key={s.key} aria-labelledby={`cs-${s.key}`}>
                  <Reveal>
                    <StopHeading n={i + 1} title={s.title} id={`cs-${s.key}`} lang={lang} />
                    <div className="space-y-4 text-base leading-[1.9] text-sr-ink md:text-lg md:leading-[34px]">
                      {claimChunks(s.claims).map((chunk, k) => (
                        <p key={k} className="max-w-[66ch]">
                          {chunk.map((claim, j) => (
                            <React.Fragment key={claim.id}>
                              {j > 0 && ' '}
                              <SrLatin text={claim.text} locale={loc} />
                              <Chip claim={claim} c={c} look="silk" />
                            </React.Fragment>
                          ))}
                        </p>
                      ))}
                    </div>
                  </Reveal>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Paper: lessons and questions, stacked */}
      {(c.lessons.length > 0 || c.faq.length > 0) && (
        <div className="border-y border-sr-line-light bg-sr-mist px-[5.5%] py-10 md:py-12">
          <div className="relative mx-auto max-w-sr-case overflow-hidden rounded-sr-panel border border-sr-line-light bg-white px-5 py-6 shadow-sr-sheet md:px-9 md:py-8">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-right bg-sr-saffron motion-safe:animate-sr-route-x" />
            <div className={`mb-[22px] flex flex-wrap ${en ? 'justify-end' : 'justify-between'} gap-x-4 gap-y-1 border-b border-sr-line-light pb-3.5 text-[12.5px] font-extrabold text-sr-gold-ink`}>
              {!en && (
              <p>
                {court ? (
                  <>
                    برگرفته از رأی {c.citation && <bdi dir="ltr">{c.citation}</bdi>} · خلاصه‌ی آموزشی
                  </>
                ) : (
                  'تجربه‌ی مراجع · بدون جزئیات شناسایی‌کننده'
                )}
              </p>
              )}
              {c.decisionDate && dateIso && (
                <p>
                  {t.decided} <time dateTime={dateIso}>{courtDate(c.decisionDate, lang)}</time>
                </p>
              )}
            </div>

            {c.lessons.length > 0 && (
              <section aria-labelledby="cs-lessons">
                <h2 id="cs-lessons" className="mb-3.5 scroll-mt-28 text-[20px] font-black leading-[1.4] text-sr-mulberry md:text-[23px]">
                  <small className="me-2 text-sm font-black text-sr-gold-ink">{num(lessonsN, lang)}</small>
                  {t.sections.lessons}
                </h2>
                <ul className="list-disc space-y-2.5 ps-[22px] text-base leading-[1.85] text-sr-ink marker:text-sr-gold-ink md:text-[16.5px]">
                  {c.lessons.map((l, i) => (
                    <li key={i}>
                      <SrLatin text={l.text} locale={loc} />
                      {l.claim && <Chip claim={l.claim} c={c} look="silk" />}
                      {l.href && (
                        <>
                          {' '}
                          <Link
                            href={l.href.startsWith('/') && !/^\/(en|fa)\//.test(l.href) ? `/${loc}${l.href}` : l.href}
                            className={`text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${focusNavy}`}
                          >
                            {t.checklistLink}
                          </Link>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                {guide && (
                  <p className="mt-4">
                    <Link href={`/${loc}${guide}`} className={`inline-flex min-h-11 items-center text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${focusNavy}`}>
                      {t.guideLink(routeLabelFa(c.route))}
                    </Link>
                  </p>
                )}
              </section>
            )}

            {c.faq.length > 0 && (
              <section aria-labelledby="cs-faq" className={c.lessons.length ? 'mt-9 border-t border-sr-line-light pt-7' : ''}>
                <h2 id="cs-faq" className="mb-4 scroll-mt-28 text-[20px] font-black leading-[1.4] text-sr-mulberry md:text-[23px]">
                  <small className="me-2 text-sm font-black text-sr-gold-ink">{num(faqN, lang)}</small>
                  {t.faq}
                </h2>
                <dl className="flex flex-col gap-3">
                  {c.faq.map((f, i) => (
                    <div key={i} className="rounded-sr-card border-s-[3px] border-sr-saffron bg-sr-blush-tint px-4 py-3.5 md:px-5 md:py-4">
                      <span aria-hidden="true" className="mb-1 block text-xs font-extrabold text-sr-gold-ink">
                        {en ? `Question ${i + 1}` : <>پرسش {toPersianDigits(i + 1)}</>}
                      </span>
                      <dt className="text-base font-bold leading-[1.8] text-sr-mulberry md:text-[16.5px]">
                        <SrLatin text={f.question} locale={loc} />
                      </dt>
                      <dd className="mt-1 text-[15px] leading-[1.85] text-sr-ink md:text-base">
                        <SrLatin text={f.answer} locale={loc} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>
      )}

      {/* 4. Related cases on the same route (real data only) */}
      {related.length > 0 && !en && (
        <section aria-labelledby="cs-related-title" className="bg-white px-[5.5%] pt-11">
          <div className="mx-auto max-w-sr-wide">
            <h2 id="cs-related-title" className="mb-4 text-[20px] font-black text-sr-mulberry">
              {caseWords.related}
            </h2>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => (
                <li key={r.id}>
                  <Reveal delay={i * 0.06} className="h-full">
                    <SrCaseCard item={r} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Source and the fixed disclaimer */}
      <div className="bg-white px-[5.5%] pb-14 pt-11">
        <div className="mx-auto flex max-w-sr-case flex-col gap-4 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint px-5 py-6 md:px-8 md:py-7">
          <p className="text-[21px] font-black text-sr-mulberry">{t.source}</p>
          {court ? (
            <>
              <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[15px]">
                {c.citation && (
                  <>
                    <dt className="text-sr-ink-muted">{t.citation}</dt>
                    <dd className="font-sr-num font-bold tabular-nums text-sr-mulberry">
                      <bdi dir="ltr">{c.citation}</bdi>
                    </dd>
                  </>
                )}
                <dt className="text-sr-ink-muted">{t.court}</dt>
                <dd className="text-sr-ink">{en ? (c.court ? c.court : 'Federal Court of Canada') : 'دادگاه فدرال کانادا'}</dd>
                {c.decisionDate && dateIso && (
                  <>
                    <dt className="text-sr-ink-muted">{t.date}</dt>
                    <dd className="text-sr-ink">
                      <time dateTime={dateIso}>{courtDate(c.decisionDate, lang)}</time>
                    </dd>
                  </>
                )}
              </dl>
              {c.officialUrl && (
                <p>
                  <a
                    href={c.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer external"
                    className={`inline-flex min-h-11 items-center font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${focusNavy}`}
                  >
                    {en ? (
                      t.officialOnSite
                    ) : (
                      <>
                        {t.officialOnSite}&nbsp;<bdi dir="ltr">decisions.fct-cf.gc.ca</bdi>
                      </>
                    )}
                    {external}
                  </a>
                </p>
              )}
              <p className="text-[13px] leading-[1.8] text-sr-ink-muted">
                {t.attribution} {t.noEndorsement}
              </p>
              <p className="text-[13px] leading-[1.8] text-sr-ink-muted">{DISCLAIMER_A[lang]}</p>
            </>
          ) : (
            <>
              <p className="text-[15px] text-sr-ink">{t.clientSource}</p>
              <p className="text-[13px] leading-[1.8] text-sr-ink-muted">{DISCLAIMER_B[lang]}</p>
            </>
          )}
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {guide && (
              <Link href={`/${loc}${guide}`} className={`${btnBase} bg-sr-mulberry font-extrabold text-white hover:bg-sr-mulberry-deep ${focusNavy}`}>
                {t.guideLink(routeLabelFa(c.route))}
              </Link>
            )}
            <Link href={`/${loc}/case-studies`} className={`${btnBase} border-[1.5px] border-sr-mulberry font-extrabold text-sr-mulberry hover:bg-white ${focusNavy}`}>
              {caseWords.allCases}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
