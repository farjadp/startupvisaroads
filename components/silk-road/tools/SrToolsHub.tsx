// ============================================================================
// Component: components/silk-road/tools/SrToolsHub.tsx
// /fa/tools with website v2 on (spec design/silk-road/specs/tools.md §1):
// the reader picks the tool by the question it answers. Three groups —
// «کجا بروم؟», «برای این مسیر واجد شرایطم؟», «چقدر پول لازم است؟» — each
// card a question, the time it takes and one link. The checkers are listed
// by country from lib/fa/tool-paths, never typed here. Server component.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import Flag from '@/components/fa/Flag';
import Faq from '@/components/fa/motion/Faq';
import { FLAG_NAME, type FlagCode } from '@/lib/fa/flags';
import type { CheckRoute } from '@/lib/fa/route-check';
import { CRS_TOOL_PATH, FUNDS_TOOL_PATH, ROUTE_MAP_PATH, checkPath } from '@/lib/fa/tool-paths';
import { toolsCommon as T, toolsHub as H } from '@/content/fa/tools';
import SrLatin from '../guide/SrLatin';
import SrToolLink from './SrToolLink';
import { ringMul } from './SrToolParts';
import { teamMatch as TM } from '@/content/fa/team-match';

const flagOf = (country: string): FlagCode | null => (country.toLowerCase() in FLAG_NAME ? (country.toLowerCase() as FlagCode) : null);

function Card({ href, tool, title, question, cta, time, primary, free, wide }: { href: string; tool: string; title: string; question: string; cta: string; time: string; primary?: boolean; free?: boolean; wide?: boolean }) {
  const body = (
    <>
      <h3 className={`text-[19px] font-black leading-[1.45] ${primary ? 'text-white' : 'text-sr-mulberry'}`}>
        <SrLatin text={title} />
      </h3>
      <p className={`mt-1.5 flex-1 text-[14.5px] leading-[1.85] ${primary ? 'text-white/90' : 'text-sr-mulberry-ink'}`}>
        <SrLatin text={question} />
      </p>
      <p className={`mt-3 text-[12.5px] font-extrabold ${primary ? 'text-sr-saffron-soft' : 'text-sr-gold-ink'}`}>
        {time}
        {free !== false && ` · ${T.free}`}
      </p>
    </>
  );
  const link = (
    <SrToolLink
      href={href}
      tool={tool}
      placement="hub"
      className={`mt-3 inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-black transition-colors duration-150 ${
        primary ? 'bg-sr-saffron text-sr-mulberry-deep hover:bg-sr-saffron-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron' : `bg-sr-mulberry text-white hover:bg-sr-mulberry-deep ${ringMul}`
      }`}
    >
      {cta}
      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
    </SrToolLink>
  );
  // A group's only card runs the full row: text at the start, the link at the end (md and up).
  if (wide)
    return (
      <li className="flex flex-col gap-1 rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="flex min-w-0 flex-col">{body}</div>
        {link}
      </li>
    );
  return (
    <li className={`flex flex-col rounded-sr-panel border px-5 py-5 sm:px-6 ${primary ? 'border-sr-mulberry bg-sr-mulberry-deep text-white' : 'border-sr-line-light bg-white'}`}>
      {body}
      {link}
    </li>
  );
}

function Group({ id, heading, note, children }: { id: string; heading: string; note: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 first:mt-0">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={id} className="text-[clamp(22px,2.4vw,30px)] font-black leading-[1.4] text-sr-mulberry">
          {heading}
        </h2>
        <p className="text-[13.5px] font-bold text-sr-ink-muted">{note}</p>
      </div>
      {children}
    </section>
  );
}

export default function SrToolsHub({ jsonLd, checks }: { jsonLd: React.ReactNode; checks: CheckRoute[] }) {
  // Checkers by country, in the order lib/fa/tool-paths lists them.
  const byCountry = new Map<string, CheckRoute[]>();
  for (const c of checks) byCountry.set(c.country, [...(byCountry.get(c.country) ?? []), c]);

  return (
    <div className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink">
      {jsonLd}
      <div className="px-4 pb-8 pt-8 md:px-[5.5%] lg:pt-12">
        <div className="mx-auto max-w-sr-desk">
          <h1 className="text-[clamp(28px,3.4vw,46px)] font-black leading-[1.25] text-sr-mulberry">{H.h1}</h1>
          <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.9] text-sr-ink-muted sm:text-[16px]">{H.sub}</p>
        </div>
      </div>

      <div className="px-4 pb-16 md:px-[5.5%]">
        <div className="mx-auto max-w-sr-desk">
          <Group id="hub-where" heading={H.groups.where.heading} note={H.groups.where.note}>
            <ul className="m-0 mt-4 grid list-none gap-4 p-0 md:grid-cols-2">
              <Card href={ROUTE_MAP_PATH} tool="map" primary title={H.cards.map.title} question={H.cards.map.question} cta={H.cards.map.cta} time={T.minutes(2)} />
              <Card href="/book-meeting" tool="mentor" title={H.cards.mentor.title} question={H.cards.mentor.question} cta={H.cards.mentor.cta} time={H.cards.mentor.time} free={false} />
            </ul>
            {/* Investor team-matching: opens the route map with the investor persona set (the card sits under its result panel). */}
            <p className="mt-4 text-[13.5px] leading-[1.8] text-sr-mulberry-ink">
              {TM.hubLead}{' '}
              <SrToolLink href={`${ROUTE_MAP_PATH}#m_persona=investor`} tool="team-match" placement="hub" className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                {TM.hubLink}
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              </SrToolLink>
            </p>
          </Group>

          <Group id="hub-eligible" heading={H.groups.eligible.heading} note={H.groups.eligible.note}>
            <ul className="m-0 mt-4 grid list-none gap-4 p-0">
              <Card wide href={CRS_TOOL_PATH} tool="crs" title={H.cards.crs.title} question={H.cards.crs.question} cta={H.cards.crs.cta} time={T.minutes(3)} />
            </ul>
            <h3 className="mt-7 text-[17px] font-black text-sr-mulberry">{H.checksBy}</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[...byCountry.entries()].map(([country, list]) => {
                const flag = flagOf(country);
                return (
                  <div key={country} className="rounded-sr-card border border-sr-line-light bg-white px-4 py-3.5">
                    <p className="flex items-center gap-2 text-[14px] font-black text-sr-mulberry">
                      {flag && <Flag code={flag} className="h-4 w-auto" />}
                      {flag ? FLAG_NAME[flag] : country}
                    </p>
                    <ul className="m-0 mt-1.5 grid list-none gap-0.5 p-0">
                      {list.map((c) => (
                        <li key={c.slug}>
                          <SrToolLink href={checkPath(c.slug as never)} tool={`check:${c.slug}`} placement="hub" className={`inline-flex min-h-11 items-center rounded-sm text-[14px] font-bold text-sr-mulberry-ink underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry ${ringMul}`}>
                            {/* One run inside the flex link, so the spaces and the parenthesis stay in place. */}
                            {/* A Latin programme name stays on one line («National Innovation, subclass 858»). */}
                            <span className="[&_bdi]:whitespace-nowrap">
                              <SrLatin text={H.cards.check.question(c.name)} />
                            </span>
                          </SrToolLink>
                          {c.finder.blocked?.codes.includes('IR') && <p className="-mt-1 mb-1 text-[12px] font-extrabold text-sr-mulberry">{H.blockedIr}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Group>

          <Group id="hub-money" heading={H.groups.money.heading} note={H.groups.money.note}>
            <ul className="m-0 mt-4 grid list-none gap-4 p-0">
              <Card wide href={FUNDS_TOOL_PATH} tool="funds" title={H.cards.funds.title} question={H.cards.funds.question} cta={H.cards.funds.cta} time={T.minutes(1)} />
            </ul>
          </Group>

          <p className="mt-8 text-[12.5px] font-bold text-sr-ink-muted">{T.legal}</p>
        </div>
      </div>

      <section aria-labelledby="hub-faq" className="bg-white px-4 py-12 md:px-[5.5%] md:py-16">
        <div className="mx-auto max-w-sr-desk">
          <h2 id="hub-faq" className="mb-6 text-[clamp(22px,2.4vw,30px)] font-black leading-[1.4] text-sr-mulberry">
            پرسش‌های پرتکرار
          </h2>
          <Faq variant="silk" items={H.faq} idPrefix="hub-faq" headingLevel="h3" defaultOpen={null} />
        </div>
      </section>
    </div>
  );
}
