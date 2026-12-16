// ============================================================================
// app/[locale]/(public)/which-path/WhichPathEn.tsx
// The English page body for /en/which-path. Server-rendered around one client
// island (the quiz), so the H1, the explanation of every outcome and the
// links to each guide are in the HTML that crawlers and answer engines read.
//
// Copy and outcomes: ./en-copy.ts. Scoring: lib/fa/path-quiz.ts (shared with
// /fa/which-path, untouched). The English site's other self-assessment, the
// Express Entry calculator, lives at /en/tools and is linked, not repeated.
//
// Not ported from the Persian page: RouteCompare and Eligibility, the two
// widgets under the Persian quiz. Their data (lib/fa/programmes.ts) carries
// Persian names and notes, and they are shared components this page may not
// edit.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { Link } from '@/routing';
import JsonLd from '@/components/JsonLd';
import { ASHAVID, FOUNDER_ID, ORGANIZATION_ID, SITE_URL, breadcrumbJsonLd, webPageJsonLd } from '@/lib/seo';
import { MAIN_CONTACT } from '@/content/contact';
import WhichPathQuizEn from './WhichPathQuizEn';
import { EN_META, EN_PAGE as P, EN_PATH, EN_RESULT, EN_UPDATED, OUTCOMES, enQuestions } from './en-copy';

const PAGE_URL = `${SITE_URL}/en${EN_PATH}`;
const label = 'font-sans text-xs font-bold uppercase tracking-[0.18em]';

/** The page's JSON-LD, shared with the website v2 template (SrWhichPathEn). */
export function whichPathEnJsonLd() {
  return [
    {
      ...webPageJsonLd({ title: EN_META.title, description: EN_META.description, url: PAGE_URL, locale: 'en' }),
      dateModified: EN_UPDATED.iso,
      author: { '@id': FOUNDER_ID },
      primaryImageOfPage: `${SITE_URL}/fa/img/which-path.webp`,
      mainEntity: { '@id': `${PAGE_URL}#assessment` },
    },
    breadcrumbJsonLd([
      { name: 'Home', url: `${SITE_URL}/en` },
      { name: 'Which route fits you?', url: PAGE_URL },
    ]),
    // The English twin of faServiceJsonLd(): what the assessment is a door to.
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${PAGE_URL}#assessment`,
      name: 'Free immigration route assessment for founders',
      description: EN_META.description,
      url: PAGE_URL,
      serviceType: 'Startup visa and entrepreneur immigration mentorship',
      provider: { '@id': ORGANIZATION_ID },
      brand: { '@type': 'Organization', name: ASHAVID.name, url: ASHAVID.url },
      areaServed: 'Worldwide',
      availableLanguage: [{ '@type': 'Language', name: 'English', alternateName: 'en' }],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD', description: 'The assessment is free.' },
    },
  ];
}

export default function WhichPathEn() {
  return (
    <div className="w-full overflow-x-clip bg-[#F2F0E9] text-[#1a1a1a]">
      <JsonLd data={whichPathEnJsonLd()} />

      {/* ── Hero ── */}
      <header className="relative overflow-hidden bg-[#1a1a1a] text-white">
        <Image
          src="/fa/img/which-path.webp"
          alt={P.heroImageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a1a]/95 via-[#1a1a1a]/80 to-[#1a1a1a]/40" />
        <div className="container relative mx-auto px-6 pb-12 pt-8">
          <nav aria-label="Breadcrumb" className="mb-10 font-sans text-xs text-white/65">
            <ol className="flex flex-wrap gap-2">
              <li><Link href="/" className="hover:text-white">{P.crumb.home}</Link></li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="text-white/90">{P.crumb.current}</li>
            </ol>
          </nav>
          <p className={`mb-5 text-[#CCFF00] ${label}`}>{P.eyebrow}</p>
          <h1 className="max-w-[20ch] font-serif text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] tracking-[-0.02em]">
            {P.h1}
            <span className="mt-4 block max-w-[46ch] font-sans text-lg font-medium leading-snug tracking-normal">{P.h1Sub}</span>
          </h1>
          <p className="mt-5 max-w-[60ch] font-sans text-base leading-relaxed text-white/75">{P.lede}</p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs text-white/65">
            <span>{P.byline.by}<span className="text-white">{P.byline.author}</span></span>
            <span>{P.byline.updated}<time dateTime={EN_UPDATED.iso} className="text-white">{EN_UPDATED.label}</time></span>
            <span>{P.byline.sources}</span>
          </p>
          <a
            href="#assessment"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-6 py-3.5 font-sans text-sm font-bold text-[#1a1a1a] transition-transform hover:-translate-y-0.5"
          >
            {P.start} <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </header>

      {/* ── The quiz ── */}
      <section id="assessment" aria-label={P.assessmentLabel} className="scroll-mt-24 px-6 py-16 md:py-24">
        <div className="container mx-auto min-h-[60vh]">
          <WhichPathQuizEn />
        </div>
      </section>

      {/* ── What it can recommend ── */}
      <section aria-labelledby="outcomes-h" className="border-t border-[#1a1a1a]/10 bg-white px-6 py-16">
        <div className="container mx-auto max-w-5xl">
          <p className={`text-[#1a1a1a]/55 ${label}`}>{P.outcomes.eyebrow}</p>
          <h2 id="outcomes-h" className="mt-2 font-serif text-3xl md:text-4xl">{P.outcomes.heading}</h2>
          <p className="mt-4 max-w-[68ch] font-sans text-[15px] leading-relaxed text-[#1a1a1a]/70">{P.outcomes.intro}</p>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left font-sans text-sm">
              <caption className="mb-3 text-left font-sans text-xs text-[#1a1a1a]/55">{P.outcomes.caption}</caption>
              <thead>
                <tr className="border-b-2 border-[#1a1a1a]">
                  <th scope="col" className="py-3 pr-4 font-bold">{P.outcomes.cols.result}</th>
                  <th scope="col" className="py-3 pr-4 font-bold">{P.outcomes.cols.when}</th>
                  <th scope="col" className="py-3 font-bold">{P.outcomes.cols.guide}</th>
                </tr>
              </thead>
              <tbody>
                {OUTCOMES.map((o) => {
                  const r = EN_RESULT[o.path];
                  return (
                    <tr key={o.path} className="border-b border-[#1a1a1a]/10 align-top">
                      <th scope="row" className="py-3 pr-4 font-bold">{r.title}</th>
                      <td className="py-3 pr-4 text-[#1a1a1a]/70">{o.when}</td>
                      <td className="py-3">
                        <Link href={r.href} className="inline-flex items-center gap-1 font-bold underline decoration-[#1a1a1a]/30 underline-offset-4 hover:decoration-[#1a1a1a]">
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
            <div>
              <h3 className="font-serif text-2xl">{P.outcomes.questions}</h3>
              <ol className="mt-3 grid list-decimal gap-1.5 pl-5 font-sans text-[15px] text-[#1a1a1a]/70">
                {enQuestions.map((q) => (
                  <li key={q.id}>{q.title}</li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="font-serif text-2xl">{P.outcomes.crs.heading}</h3>
              <p className="mt-3 font-sans text-[15px] leading-relaxed text-[#1a1a1a]/70">{P.outcomes.crs.body}</p>
              <Link href="/tools" className="mt-4 inline-flex items-center gap-2 font-sans text-sm font-bold underline decoration-[#1a1a1a]/30 underline-offset-4 hover:decoration-[#1a1a1a]">
                {P.outcomes.crs.link} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Talk it through ── */}
      <section aria-labelledby="book-h" className="bg-[#1a1a1a] px-6 py-16 text-white">
        <div className="container mx-auto grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
          <div>
            <p className={`text-[#CCFF00] ${label}`}>{P.book.eyebrow}</p>
            <h2 id="book-h" className="mt-2 font-serif text-3xl leading-tight md:text-4xl">{P.book.heading}</h2>
            <p className="mt-3 max-w-[52ch] font-sans text-white/75">{P.book.body}</p>
            <Link href="/book-meeting" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-6 py-3.5 font-sans text-sm font-bold text-[#1a1a1a] transition-transform hover:-translate-y-0.5">
              {P.book.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <address className="grid gap-2 font-sans text-sm not-italic text-white/80">
            <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className="hover:text-white">{P.book.telegram}{MAIN_CONTACT.telegramHandle}</a>
            <a href={MAIN_CONTACT.tel} className="tabular-nums hover:text-white">{P.book.phone}{MAIN_CONTACT.phone}</a>
            <a href={`mailto:${MAIN_CONTACT.email}`} className="hover:text-white">{MAIN_CONTACT.email}</a>
          </address>
        </div>
      </section>

      {/* ── Notice ── */}
      <section className="border-t border-[#1a1a1a]/10 bg-[#F9F9F9] px-6 py-8">
        <div className="container mx-auto flex max-w-4xl items-start gap-4">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#1a1a1a]/30" aria-hidden="true" />
          <p className="font-sans text-[11px] leading-relaxed text-[#1a1a1a]/55">
            <strong>{P.notice.label}</strong>
            {P.notice.before}
            {EN_UPDATED.label}
            {P.notice.after}
          </p>
        </div>
      </section>
    </div>
  );
}
