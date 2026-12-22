// ============================================================================
// Component: components/silk-road/idea/SrIdeaPage.tsx
// /fa/idea-assessment: one page that introduces the idea assessment tool.
// Navy hero with a sample answer that can be compared with a fuller one, the
// three versions of the form, the night road with its four stations (the
// tool's own waiting screen), what is checked, the two countries, what
// happens to the data, questions, and the two ways in. Copy:
// content/fa/idea-assessment.ts. JSON-LD is in the route file.
// ============================================================================
import React from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { MAIN_CONTACT } from '@/content/contact';
import { IDEA_APP_URL, ideaPage } from '@/content/fa/idea-assessment';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import Reveal from '@/components/fa/motion/Reveal';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';
import { goldPill, outlinePill, textLink } from '../buttons';
import { SrIdeaDoors, SrIdeaSample } from './SrIdeaIslands';

const BAND = 'px-5 py-14 md:px-[5.5%] md:py-20';
const WRAP = 'mx-auto max-w-sr-wide';
const H2 = 'text-[27px] font-black leading-[1.45] text-sr-mulberry [text-wrap:balance] md:text-[36px]';
const LEAD = 'mt-3 max-w-[62ch] text-base leading-[1.95] text-sr-ink md:text-[17px]';
const onNavy = 'focus-visible:outline-sr-saffron';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function SrIdeaPage() {
  const c = ideaPage;
  return (
    <article className="overflow-x-clip bg-white font-sr text-sr-ink">
      {/* Hero */}
      <header className="bg-sr-mulberry-deep px-5 pb-14 pt-8 text-white md:px-[5.5%] md:pb-20 md:pt-10">
        <div className={WRAP}>
          <nav aria-label="breadcrumb" className="text-[13px] font-bold text-sr-saffron-soft">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className={`inline-flex min-h-11 items-center rounded-sm hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 ${onNavy}`}>
                  خانه
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                {c.crumb}
              </li>
            </ol>
          </nav>
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <div>
              <h1 id="idea-title" className="text-[clamp(34px,5vw,60px)] font-black leading-[1.35] [text-wrap:balance]">
                {c.hero.title}
              </h1>
              <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.95] text-white/85">{c.hero.sub}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#start" className={`${goldPill} min-h-[52px] ${onNavy}`}>
                  {c.hero.primary}
                </a>
                <a
                  href="#questions"
                  className={`inline-flex min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-white/40 px-6 text-sm font-extrabold transition-colors duration-150 hover:border-sr-saffron hover:text-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] ${onNavy}`}
                >
                  {c.hero.secondary}
                </a>
              </div>
            </div>
            <SrIdeaSample />
          </div>
        </div>
      </header>

      {/* Three versions of the form */}
      <section id="questions" aria-labelledby="idea-doors" className={`${BAND} scroll-mt-20`}>
        <div className={WRAP}>
          <h2 id="idea-doors" className={H2}>
            {c.doors.title}
          </h2>
          <p className={LEAD}>{c.doors.lead}</p>
          <SrIdeaDoors />
        </div>
      </section>

      {/* The night road */}
      <section aria-labelledby="idea-path" className={`${BAND} bg-sr-mulberry text-white`}>
        <div className={WRAP}>
          <h2 id="idea-path" className="text-[27px] font-black leading-[1.45] [text-wrap:balance] md:text-[36px]">
            {c.path.title}
          </h2>
          <Reveal className="relative mt-10 lg:mt-14">
            <span aria-hidden="true" className="absolute bottom-6 right-[9px] top-3 border-r-2 border-dotted border-sr-saffron/70 lg:bottom-auto lg:left-0 lg:right-3 lg:top-[9px] lg:border-r-0 lg:border-t-2" />
            <ol className="relative grid gap-9 lg:grid-cols-4 lg:gap-8">
              {c.path.steps.map((s) => (
                <li key={s.title} className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-5 lg:block">
                  <span aria-hidden="true" className="mt-2 block size-5 rounded-full border-4 border-sr-mulberry bg-sr-saffron lg:-ms-1 lg:mt-0" />
                  <div>
                    <h3 className="text-xl font-black leading-[1.6] text-sr-saffron-soft lg:mt-5">{s.title}</h3>
                    <p className="mt-2 text-[15.5px] leading-[1.95] text-white/85">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* What is checked */}
      <section aria-labelledby="idea-checks" className={BAND}>
        <div className={`${WRAP} grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14`}>
          <div className="lg:sticky lg:top-28 lg:h-fit">
            <h2 id="idea-checks" className={H2}>
              {c.checks.title}
            </h2>
            <p className={LEAD}>{c.checks.lead}</p>
          </div>
          <div>
            <dl className="border-t border-sr-line-light">
              {c.checks.items.map((x) => (
                <div key={x.q} className="grid gap-x-8 gap-y-1 border-b border-sr-line-light py-6 sm:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
                  <dt className="text-lg font-black leading-[1.7] text-sr-mulberry">{x.q}</dt>
                  <dd className="text-base leading-[1.95]">{x.a}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[15px] font-bold leading-[1.9] text-sr-gold-ink">{c.checks.depth}</p>
          </div>
        </div>
      </section>

      {/* Two countries */}
      <section aria-labelledby="idea-places" className={`${BAND} border-y border-sr-line-light bg-sr-blush-tint`}>
        <div className={WRAP}>
          <h2 id="idea-places" className={H2}>
            {c.places.title}
          </h2>
          <p className={LEAD}>{c.places.lead}</p>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
            {c.places.items.map((p) => (
              <div key={p.name}>
                <h3 className="flex items-center gap-3 text-2xl font-black text-sr-mulberry">
                  <Flag code={p.flag} className="h-6 w-auto" />
                  {p.name}
                </h3>
                <p className="mt-3 max-w-[56ch] text-base leading-[1.95]">
                  <SrLatin text={p.body} />
                </p>
                <div className="mt-2 flex flex-wrap gap-x-6 text-[15px]">
                  <SrTrackedLink href={p.guide.href} area="page" className={textLink}>
                    {p.guide.label}
                  </SrTrackedLink>
                  {p.source && (
                    <a href={p.source.url} {...ext} className={textLink}>
                      {p.source.label}
                      <span className="sr-only"> {c.newWindow}</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data */}
      <section aria-labelledby="idea-data" className={BAND}>
        <div className={WRAP}>
          <h2 id="idea-data" className={H2}>
            {c.data.title}
          </h2>
          <p className={LEAD}>{c.data.lead}</p>
          <table className="mt-8 block w-full text-start md:table">
            <thead className="sr-only md:not-sr-only md:table-header-group">
              <tr>
                {c.data.head.map((h) => (
                  <th key={h} scope="col" className="border-b-2 border-sr-mulberry pb-3 pe-6 text-start text-sm font-black text-sr-mulberry">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="block border-t border-sr-line-light md:table-row-group md:border-t-0">
              {c.data.rows.map((r) => (
                <tr key={r.what} className="block border-b border-sr-line-light py-4 md:table-row md:py-0">
                  <th scope="row" className="block text-start text-lg font-black text-sr-mulberry md:table-cell md:py-5 md:pe-6">
                    {r.what}
                  </th>
                  <td className="mt-1 block leading-[1.9] md:table-cell md:py-5 md:pe-6">
                    <span className="text-sr-ink-muted md:hidden">{c.data.head[1]}: </span>
                    {r.who}
                  </td>
                  <td className="block leading-[1.9] md:table-cell md:py-5">
                    <span className="text-sr-ink-muted md:hidden">{c.data.head[2]}: </span>
                    <span className={r.sent ? '' : 'font-extrabold text-sr-mulberry'}>{r.ai}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-5 text-[15px] leading-[1.9]">{c.data.foot}</p>
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="idea-faq" className={`${BAND} border-t border-sr-line-light`}>
        <div className={`${WRAP} grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14`}>
          <h2 id="idea-faq" className={H2}>
            {c.faq.title}
          </h2>
          <div className="border-t border-sr-line-light">
            {c.faq.items.map((f) => (
              <details key={f.q} className="group border-b border-sr-line-light">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-extrabold leading-[1.7] text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="font-sr-num text-2xl font-semibold text-sr-gold-ink transition-transform duration-150 group-open:rotate-45 motion-reduce:transition-none">
                    +
                  </span>
                </summary>
                <p className="max-w-[66ch] pb-5 text-base leading-[1.95]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Two ways in */}
      <section id="start" aria-labelledby="idea-start" className={`${BAND} scroll-mt-20 border-t border-sr-line-light bg-sr-blush`}>
        <div className={WRAP}>
          <h2 id="idea-start" className={H2}>
            {c.start.title}
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-16">
            <div>
              <h3 className="text-xl font-black text-sr-mulberry">{c.start.ask.title}</h3>
              <p className="mt-2 max-w-[60ch] leading-[1.95]">{c.start.ask.body}</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <SrTrackedLink href="/book-meeting" area="cta" className={`${goldPill} min-h-[52px]`}>
                  {c.start.ask.book}
                </SrTrackedLink>
                <a href={MAIN_CONTACT.telegram} {...ext} className={`${outlinePill} min-h-[52px]`}>
                  <Send aria-hidden="true" className="h-4 w-4" />
                  {c.start.ask.telegram}
                  <span className="sr-only"> {c.newWindow}</span>
                </a>
              </div>
            </div>
            <div className="border-t border-sr-mulberry/20 pt-8 md:border-s md:border-t-0 md:ps-10 md:pt-0">
              <h3 className="text-xl font-black text-sr-mulberry">{c.start.have.title}</h3>
              <p className="mt-2 leading-[1.95]">{c.start.have.body}</p>
              <a href={IDEA_APP_URL} className={`${textLink} mt-3`}>
                {c.start.have.action}
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
