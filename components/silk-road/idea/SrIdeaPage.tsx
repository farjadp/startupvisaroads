// ============================================================================
// Component: components/silk-road/idea/SrIdeaPage.tsx
// /fa/idea-assessment: one page that introduces the idea assessment tool.
// Navy hero with a short recording of the tool, Farjad's video with its
// chapters, the tool's screens, the three versions of the form with a sample
// answer, the night road, the feature list, the three packages, the four
// countries, what happens to the data, questions, and the two ways in. Copy:
// content/fa/idea-assessment.ts. JSON-LD is in the route file.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import {
  ArrowLeft, BadgeCheck, ChartColumn, Check, ClipboardCheck, ClipboardList, FileUser, Gauge, Globe, Handshake, Landmark, Languages, Lightbulb,
  ListChecks, LockKeyhole, Map as MapIcon, Printer, Puzzle, Radar, Rocket, Route, Rows3, ScrollText, SearchCheck, Send, Table2, TrendingUp, Users, type LucideIcon,
} from 'lucide-react';
import { MAIN_CONTACT } from '@/content/contact';
import { IDEA_APP_URL, IDEA_ROADMAP_URL, ideaPage } from '@/content/fa/idea-assessment';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';
import { IDEA_BOOK_PATH } from '@/content/fa/idea-booking';
import { OFFER, type OfferLeft } from '@/lib/idea/offer';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { goldPill, outlinePill, textLink } from '../buttons';
import { SrIdeaDoors, SrIdeaSample, SrIdeaTour } from './SrIdeaIslands';
import { SrIdeaClip, SrIdeaRoad, SrIdeaVideo } from './SrIdeaMedia';

const ICONS: Record<string, LucideIcon> = {
  path: Route, team: Users, resume: FileUser, search: SearchCheck, lock: LockKeyhole, verdict: BadgeCheck, next: ListChecks,
  market: ChartColumn, map: MapIcon, idea: Lightbulb, language: Languages, score: Gauge, check: SearchCheck, patent: ScrollText,
  rocket: Rocket, globe: Globe, partner: Handshake, papers: ClipboardList, radar: Radar, rows: Rows3, official: Landmark, plan: ClipboardCheck, progress: TrendingUp,
  feature: Puzzle, stats: Table2, print: Printer,
};

const BAND = 'px-5 py-14 md:px-[5.5%] md:py-20';
const WRAP = 'mx-auto max-w-sr-wide';
const H2 = 'text-[27px] font-black leading-[1.45] text-sr-mulberry [text-wrap:balance] md:text-[36px]';
const LEAD = 'mt-3 max-w-[62ch] text-base leading-[1.95] text-sr-ink md:text-[17px]';
const onNavy = 'focus-visible:outline-sr-saffron';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

const PLAN_KEYS = ['idea-simple', 'idea-standard', 'idea-premium'] as const;

/** `left`: free places not yet given; null when the count could not be read (the offer then shows no numbers). */
export default function SrIdeaPage({ left }: { left: OfferLeft | null }) {
  const c = ideaPage;
  const open = { premium: !left || left.premium > 0, standard: !left || left.standard > 0 };
  const badges = [null, open.standard ? c.offer.standard.badge : null, open.premium ? c.offer.premium.badge : null];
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
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <h1 id="idea-title" className="text-[clamp(34px,4.4vw,54px)] font-black leading-[1.35] [text-wrap:balance]">
                {c.hero.title}
              </h1>
              <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.95] text-white/85">{c.hero.sub}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#start" className={`${goldPill} min-h-[52px] ${onNavy}`}>
                  {c.hero.primary}
                </a>
                <a
                  href="#video"
                  className={`inline-flex min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-white/40 px-6 text-sm font-extrabold transition-colors duration-150 hover:border-sr-saffron hover:text-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] ${onNavy}`}
                >
                  {c.hero.secondary}
                </a>
              </div>
              <p className="mt-5 text-[15px] font-bold leading-[1.9] text-sr-saffron-soft">{c.hero.note}</p>
            </div>
            <SrIdeaClip />
          </div>
        </div>
      </header>

      {/* The introduction on YouTube */}
      <section id="video" aria-labelledby="idea-video" className={`${BAND} scroll-mt-20`}>
        <div className={WRAP}>
          <h2 id="idea-video" className={H2}>
            {c.video.title}
          </h2>
          <p className={LEAD}>{c.video.lead}</p>
          <SrIdeaVideo />
        </div>
      </section>

      {/* The tool's screens */}
      <section aria-labelledby="idea-tour" className={`${BAND} border-y border-sr-line-light bg-sr-blush-tint`}>
        <div className={WRAP}>
          <h2 id="idea-tour" className={H2}>
            {c.tour.title}
          </h2>
          <p className={LEAD}>{c.tour.lead}</p>
          <SrIdeaTour />
        </div>
      </section>

      {/* Three versions of the form, and what a fuller answer looks like */}
      <section id="questions" aria-labelledby="idea-doors" className={`${BAND} scroll-mt-20`}>
        <div className={WRAP}>
          <h2 id="idea-doors" className={H2}>
            {c.doors.title}
          </h2>
          <p className={LEAD}>{c.doors.lead}</p>
          <SrIdeaDoors />
          <div className="mt-14 grid items-center gap-8 lg:mt-20 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14">
            <div>
              <h2 className={H2}>{c.sample.title}</h2>
              <p className={LEAD}>{c.sample.lead}</p>
            </div>
            <SrIdeaSample />
          </div>
        </div>
      </section>

      {/* The night road */}
      <section aria-labelledby="idea-path" className={`${BAND} bg-sr-mulberry text-white`}>
        <div className={WRAP}>
          <h2 id="idea-path" className="text-[27px] font-black leading-[1.45] [text-wrap:balance] md:text-[36px]">
            {c.path.title}
          </h2>
          <SrIdeaRoad />
        </div>
      </section>

      {/* Features */}
      <section id="features" aria-labelledby="idea-features" className={`${BAND} scroll-mt-20`}>
        <div className={WRAP}>
          <h2 id="idea-features" className={H2}>
            {c.features.title}
          </h2>
          <p className={LEAD}>{c.features.lead}</p>
          <table className="mt-10 w-full table-fixed border-collapse text-start">
            <colgroup>
              <col />
              {c.plans.items.map((p) => (
                <col key={p.name} className="w-[58px] sm:w-[96px] lg:w-[150px]" />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="sticky top-20 z-10 border-b-2 border-sr-mulberry bg-white pb-3 pt-4 text-start align-bottom text-sm font-black text-sr-mulberry">
                  {c.features.head}
                </th>
                {c.plans.items.map((p) => (
                  <th key={p.name} scope="col" className="sticky top-20 z-10 border-b-2 border-sr-mulberry bg-white pb-3 pt-4 text-center align-bottom text-[13px] font-black leading-[1.6] text-sr-mulberry sm:text-[17px]">
                    {p.name}
                    <span className="block text-[11px] font-bold text-sr-gold-ink sm:text-sm">
                      {p.price} {p.unit}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            {c.features.groups.map((g) => (
              <tbody key={g.title}>
                <tr>
                  <th scope="rowgroup" colSpan={4} className="pb-2 pt-10 text-start text-xl font-black text-sr-mulberry">
                    {g.title}
                  </th>
                </tr>
                {g.items.map((f) => {
                  const Icon = ICONS[f.icon];
                  return (
                    <tr key={f.name} className="border-b border-sr-line-light">
                      <th scope="row" className="py-4 pe-3 text-start align-top font-normal">
                        <span className="flex gap-4">
                          <Icon aria-hidden="true" strokeWidth={1.75} className="mt-1 hidden h-6 w-6 shrink-0 text-sr-gold-ink sm:block" />
                          <span className="min-w-0">
                            <span className="block text-base font-black leading-[1.7] text-sr-mulberry sm:text-[17px]">{f.name}</span>
                            <span className="mt-0.5 block max-w-[58ch] text-sm leading-[1.85] sm:text-[15px]">{f.body}</span>
                          </span>
                        </span>
                      </th>
                      {f.in.map((x, n) => (
                        <td key={c.plans.items[n].name} className="px-1 py-4 text-center align-middle text-[13px] font-extrabold leading-[1.6] text-sr-mulberry sm:text-[15px]">
                          {typeof x === 'string' ? (
                            x
                          ) : (
                            <>
                              {x ? (
                                <Check aria-hidden="true" strokeWidth={3} className="mx-auto h-5 w-5 text-sr-gold-ink" />
                              ) : (
                                <span aria-hidden="true" className="mx-auto block h-0.5 w-3 bg-sr-mulberry/25" />
                              )}
                              <span className="sr-only">{x ? c.features.yes : c.features.no}</span>
                            </>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      {/* The free places */}
      {(open.premium || open.standard) && (
        <section id="offer" aria-labelledby="idea-offer" className={`${BAND} scroll-mt-20 bg-sr-mulberry-deep text-white`}>
          <div className={WRAP}>
            <h2 id="idea-offer" className="text-[27px] font-black leading-[1.45] [text-wrap:balance] md:text-[36px]">
              {c.offer.title}
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-[1.95] text-white/85 md:text-[17px]">{c.offer.lead}</p>
            <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] md:gap-12">
              {(['premium', 'standard'] as const).map((k) => {
                const n = left?.[k] ?? OFFER[k];
                return (
                  <div key={k}>
                    <div aria-hidden="true" className="flex items-center gap-3 sm:gap-4">
                      {Array.from({ length: OFFER[k] }, (_, i) => (
                        <span key={i} className={`size-5 rounded-full ${i < n ? 'bg-sr-saffron shadow-[0_0_18px_5px_rgba(201,161,91,0.45)]' : 'border-2 border-white/35'}`} />
                      ))}
                    </div>
                    <h3 className="mt-6 text-2xl font-black text-sr-saffron-soft">{c.offer[k].name}</h3>
                    <p className="mt-1 text-lg font-bold leading-[1.8]">{c.offer[k].plan}</p>
                    {left && <p className="mt-1 text-[15px] text-white/80">{n > 0 ? c.offer.left(fa(n), fa(OFFER[k])) : c.offer.full}</p>}
                  </div>
                );
              })}
            </div>
            <div className="mt-10 flex flex-col gap-6 border-t border-white/20 pt-6 md:flex-row md:items-center md:justify-between">
              <p className="max-w-[62ch] text-[15px] leading-[1.95] text-white/85">{c.offer.rule}</p>
              <SrTrackedLink href={IDEA_BOOK_PATH} area="cta" className={`${goldPill} min-h-[52px] shrink-0 ${onNavy}`}>
                {c.offer.action}
              </SrTrackedLink>
            </div>
          </div>
        </section>
      )}

      {/* Packages */}
      <section id="packages" aria-labelledby="idea-plans" className={`${BAND} scroll-mt-20 border-t border-sr-line-light bg-sr-blush`}>
        <div className={WRAP}>
          <h2 id="idea-plans" className={H2}>
            {c.plans.title}
          </h2>
          <p className={LEAD}>{c.plans.lead}</p>
          <div className="mt-10 grid overflow-hidden rounded-sr-panel border border-sr-mulberry/15 bg-white lg:grid-cols-3">
            {c.plans.items.map((p, i) => {
              const top = i === c.plans.items.length - 1;
              return (
                <section
                  key={p.name}
                  aria-labelledby={`idea-plan-${i}`}
                  className={`flex flex-col p-6 sm:p-8 ${top ? 'bg-sr-mulberry text-white' : 'border-b border-sr-line-light lg:border-b-0 lg:border-e'}`}
                >
                  <h3 id={`idea-plan-${i}`} className={`text-xl font-black ${top ? 'text-sr-saffron-soft' : 'text-sr-gold-ink'}`}>
                    {p.name}
                  </h3>
                  <p className={`mt-2 flex items-baseline gap-2 text-[40px] font-black leading-[1.4] ${top ? 'text-white' : 'text-sr-mulberry'}`}>
                    {p.price}
                    {p.unit && <span className="text-lg font-bold">{p.unit}</span>}
                  </p>
                  <p className={`min-h-[1.9em] text-[15px] font-extrabold ${top ? 'text-sr-saffron-soft' : 'text-sr-gold-ink'} ${badges[i] ? '' : 'hidden lg:block'}`}>{badges[i]}</p>
                  <p className={`mt-2 text-base leading-[1.9] lg:min-h-[3.8em] ${top ? 'text-white/85' : ''}`}>{p.who}</p>
                  <div className="mt-5 flex-1">
                    {i > 0 && <p className="mb-2 text-[15px] font-extrabold">{c.plans.includes}</p>}
                    <ul className="space-y-2.5">
                      {p.points.map((x) => (
                        <li key={x} className="flex gap-3 text-base leading-[1.8]">
                          <Check aria-hidden="true" className={`mt-1.5 h-4 w-4 shrink-0 ${top ? 'text-sr-saffron' : 'text-sr-gold-ink'}`} strokeWidth={3} />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <SrTrackedLink href={`${IDEA_BOOK_PATH}?plan=${PLAN_KEYS[i]}`} area="cta" className={`${i === 0 ? outlinePill : goldPill} mt-8 min-h-[52px] sm:!w-full ${top ? onNavy : ''}`}>
                    {p.action}
                  </SrTrackedLink>
                </section>
              );
            })}
          </div>
          <p className="mt-5 text-[15px] leading-[1.9]">{c.plans.foot}</p>
        </div>
      </section>

      {/* The four countries */}
      <section aria-labelledby="idea-places" className={`${BAND} border-y border-sr-line-light bg-sr-blush-tint`}>
        <div className={WRAP}>
          <h2 id="idea-places" className={H2}>
            {c.places.title}
          </h2>
          <p className={LEAD}>{c.places.lead}</p>
          {/* Two large, then three: five countries fill both rows. */}
          <div className="mt-8 grid gap-10 md:grid-cols-6 md:gap-x-10 md:gap-y-14">
            {c.places.items.map((p, i) => (
              <div key={p.name} className={i < 2 ? 'md:col-span-3' : 'md:col-span-2'}>
                <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-sr-panel">
                  <Image src={p.photo.src} alt={p.photo.alt} fill sizes={i < 2 ? '(min-width: 768px) 45vw, 100vw' : '(min-width: 768px) 30vw, 100vw'} className="object-cover" />
                </div>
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
          <p className="mt-10 border-t border-sr-mulberry/20 pt-5 text-base leading-[1.95]">
            {c.places.roadmap.lead}{' '}
            <a href={IDEA_ROADMAP_URL} className={textLink}>
              {c.places.roadmap.action}
            </a>
          </p>
        </div>
      </section>

      {/* The two-way NDA */}
      <section id="nda" aria-labelledby="idea-nda" className={`${BAND} scroll-mt-20`}>
        <div className={WRAP}>
          <h2 id="idea-nda" className={H2}>
            {c.nda.title}
          </h2>
          <p className={LEAD}>{c.nda.lead}</p>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
            {[c.nda.ours, c.nda.yours].map((side) => (
              <div key={side.title}>
                <h3 className="border-b-2 border-sr-mulberry pb-3 text-xl font-black text-sr-mulberry">{side.title}</h3>
                <ul>
                  {side.items.map((x) => (
                    <li key={x} className="flex gap-3 border-b border-sr-line-light py-4 text-base leading-[1.9]">
                      <Check aria-hidden="true" className="mt-1.5 h-4 w-4 shrink-0 text-sr-gold-ink" strokeWidth={3} />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[15px] leading-[1.9]">{c.nda.foot}</p>
        </div>
      </section>

      {/* Data */}
      <section aria-labelledby="idea-data" className={`${BAND} border-t border-sr-line-light`}>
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
                <SrTrackedLink href={IDEA_BOOK_PATH} area="cta" className={`${goldPill} min-h-[52px]`}>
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
