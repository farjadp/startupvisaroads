// ============================================================================
// Component: components/silk-road/tools/SrToolsHub.tsx
// /fa/tools with website v2 on (spec design/silk-road/specs/tools.md §1):
// four tools, each a question, one link and what it takes; then the route
// checkers, one row per country, listed from lib/fa/tool-paths and never
// typed here; then two ways to a person. Server component.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import Flag from '@/components/fa/Flag';
import Faq from '@/components/fa/motion/Faq';
import { FLAG_NAME, type FlagCode } from '@/lib/fa/flags';
import type { CheckRoute } from '@/lib/fa/route-check';
import { CRS_TOOL_PATH, FUNDS_TOOL_PATH, IDEA_TOOL_PATH, ROUTE_MAP_PATH, checkPath } from '@/lib/fa/tool-paths';
import { toolsCommon as T, toolsHub as H } from '@/content/fa/tools';
import SrLatin from '../guide/SrLatin';
import SrToolLink from './SrToolLink';
import { ringMul } from './SrToolParts';
import { teamMatch as TM } from '@/content/fa/team-match';

const flagOf = (country: string): FlagCode | null => (country.toLowerCase() in FLAG_NAME ? (country.toLowerCase() as FlagCode) : null);

const free = (minutes: number) => `${T.minutes(minutes)} · ${T.free}`;
const quiet = `inline-flex min-h-11 items-center rounded-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`;

function Card({ href, tool, title, question, cta, time, primary }: { href: string; tool: string; title: string; question: string; cta: string; time: string; primary?: boolean }) {
  return (
    <li className={`flex flex-col rounded-sr-panel border px-5 py-5 sm:px-6 ${primary ? 'border-sr-mulberry bg-sr-mulberry-deep text-white' : 'border-sr-line-light bg-white'}`}>
      <h2 className={`text-[20px] font-black leading-[1.45] ${primary ? 'text-white' : 'text-sr-mulberry'}`}>
        <SrLatin text={title} />
      </h2>
      <p className={`mt-1 flex-1 text-[15px] leading-[1.85] ${primary ? 'text-white/90' : 'text-sr-mulberry-ink'}`}>
        <SrLatin text={question} />
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <SrToolLink
          href={href}
          tool={tool}
          placement="hub"
          className={`inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-black transition-colors duration-150 ${
            primary
              ? 'bg-sr-saffron text-sr-mulberry-deep hover:bg-sr-saffron-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron'
              : `bg-sr-mulberry text-white hover:bg-sr-mulberry-deep ${ringMul}`
          }`}
        >
          {cta}
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        </SrToolLink>
        <p className={`text-[13px] font-bold ${primary ? 'text-sr-saffron-soft' : 'text-sr-gold-ink'}`}>{time}</p>
      </div>
    </li>
  );
}

/** One route checker: the whole row is the link. */
function Check({ route }: { route: CheckRoute }) {
  return (
    <SrToolLink
      href={checkPath(route.slug as never)}
      tool={`check:${route.slug}`}
      placement="hub"
      className={`group flex min-h-11 items-center justify-between gap-3 rounded-sm py-1.5 text-[14.5px] font-bold leading-[1.7] text-sr-mulberry-ink ${ringMul}`}
    >
      <span className="underline-offset-4 group-hover:underline [&_bdi]:whitespace-nowrap">
        <SrLatin text={route.name} />
        {route.finder.blocked?.codes.includes('IR') && <span className="block text-[12.5px] font-bold text-sr-gold-ink">{H.blockedIr}</span>}
      </span>
      <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 text-sr-gold-ink" />
    </SrToolLink>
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
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
            <Card href={ROUTE_MAP_PATH} tool="map" primary title={H.cards.map.title} question={H.cards.map.question} cta={H.cards.map.cta} time={free(2)} />
            <Card href={IDEA_TOOL_PATH} tool="idea" title={H.cards.idea.title} question={H.cards.idea.question} cta={H.cards.idea.cta} time={H.cards.idea.time} />
            <Card href={CRS_TOOL_PATH} tool="crs" title={H.cards.crs.title} question={H.cards.crs.question} cta={H.cards.crs.cta} time={free(3)} />
            <Card href={FUNDS_TOOL_PATH} tool="funds" title={H.cards.funds.title} question={H.cards.funds.question} cta={H.cards.funds.cta} time={free(1)} />
          </ul>

          <section aria-labelledby="hub-eligible" className="mt-12">
            <h2 id="hub-eligible" className="text-[clamp(22px,2.4vw,30px)] font-black leading-[1.4] text-sr-mulberry">
              {H.groups.eligible.heading}
            </h2>
            <p className="mt-1 text-[14.5px] leading-[1.85] text-sr-ink-muted">{H.groups.eligible.note}</p>
            {/* One sheet, one row per country: the flag and the name at the start, its routes beside them. */}
            <div className="mt-4 overflow-hidden rounded-sr-panel border border-sr-line-light bg-white px-5 pb-2 sm:px-6">
              {/* Every row has a line above it; the first of each column is pulled out of the sheet. */}
              <div className="-mt-px gap-x-12 lg:columns-2">
              {[...byCountry.entries()].map(([country, list]) => {
                const flag = flagOf(country);
                return (
                  <div key={country} className="grid break-inside-avoid grid-cols-[104px_minmax(0,1fr)] gap-x-3 border-t border-sr-line-light py-1.5">
                    <h3 className="flex min-h-11 items-center gap-2 self-start text-[14.5px] font-black text-sr-mulberry">
                      {flag && <Flag code={flag} className="h-4 w-auto" />}
                      {flag ? FLAG_NAME[flag] : country}
                    </h3>
                    <ul className="m-0 list-none p-0">
                      {list.map((c) => (
                        <li key={c.slug}>
                          <Check route={c} />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              </div>
            </div>
          </section>

          {/* Two ways to a person: the mentor, and the investor's team match (opens the route map with that persona set). */}
          <div className="mt-8 grid gap-1 text-[14.5px] leading-[1.85] text-sr-mulberry-ink">
            <p>
              {H.cards.mentor.question}{' '}
              <SrToolLink href="/book-meeting" tool="mentor" placement="hub" className={quiet}>
                {H.cards.mentor.cta}
              </SrToolLink>
            </p>
            <p>
              {TM.hubLead}{' '}
              <SrToolLink href={`${ROUTE_MAP_PATH}#m_persona=investor`} tool="team-match" placement="hub" className={quiet}>
                {TM.hubLink}
              </SrToolLink>
            </p>
          </div>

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
