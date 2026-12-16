// ============================================================================
// Component: components/silk-road/cases/SrCaseIndex.tsx
// Template 13 (spec 13): the v2 /fa/case-studies. Pale masthead with the live
// h1, direct answer and hub note; filter band of plain links (route, outcome,
// static «کانادا»); the newest case of the list as a navy feature with three
// steps; every other case as a card. Filtering stays on the server (query
// links, noindex views) exactly as the live CaseIndex derives it, so all ten
// case links are in the server HTML. Rendered only when siteV2For('fa').
// ============================================================================
import React from 'react';
import Link from 'next/link';
import type { CaseFilters, CaseListItem } from '@/lib/case-studies/public';
import { CASE_OUTCOMES, isFavourable, type CaseOutcome } from '@/lib/case-studies/outcomes';
import { COPY, type Lang } from '@/components/case-studies/copy';
import SrIceHero from '../SrIceHero';
import SrEmptyState from '../SrEmptyState';
import Reveal from '@/components/fa/motion/Reveal';
import SrCaseFeature from './SrCaseFeature';
import SrCaseCard from './SrCaseCard';
import { caseWordsFor, routeLabelFor } from './words';
import { focusNavy } from '../journal/ui';

export function caseIndexHref(f: CaseFilters, lang: Lang = 'fa'): string {
  const qs = new URLSearchParams();
  if (f.route) qs.set('route', f.route);
  if (f.outcome) qs.set('outcome', f.outcome);
  const s = qs.toString();
  return `/${lang}/case-studies${s ? `?${s}` : ''}`;
}

/** The same derivation as the live CaseIndex (spec 13 §5a). Pure, tested. */
export function deriveIndex(all: CaseListItem[], filters: CaseFilters) {
  const routes = Array.from(new Set(all.map((i) => i.route)));
  const outcomes = CASE_OUTCOMES.filter((o) => all.some((i) => i.outcome === o));
  const items = all.filter((i) => (!filters.route || i.route === filters.route) && (!filters.outcome || i.outcome === filters.outcome));
  return { routes, outcomes, items, filtered: !!(filters.route || filters.outcome), mixedTypes: new Set(all.map((i) => i.type)).size > 1 };
}

function Chip({ href, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={current ? 'true' : undefined}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[13px] font-extrabold transition-colors duration-150 ${focusNavy} ${
        current ? 'border-sr-mulberry bg-sr-mulberry text-sr-saffron' : 'border-sr-line-light bg-sr-blush-tint text-sr-mulberry hover:border-sr-saffron hover:bg-white'
      }`}
    >
      {children}
    </Link>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
      <p aria-hidden="true" className="min-w-[44px] text-[13px] font-extrabold text-sr-ink-muted">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

function Shape({ outcome }: { outcome: CaseOutcome }) {
  return <span aria-hidden="true" className={`h-2.5 w-2.5 flex-none border-2 border-current ${isFavourable(outcome) ? 'rounded-full' : 'bg-current'}`} />;
}

export default function SrCaseIndex({ all, filters, lang = 'fa' }: { all: CaseListItem[]; filters: CaseFilters; /** `en`: /en/case-studies (siteV2TemplateFor('en', 'cases')). */ lang?: Lang }) {
  const t = COPY[lang];
  const en = lang === 'en';
  const caseWords = caseWordsFor(lang);
  const { routes, outcomes, items, filtered, mixedTypes } = deriveIndex(all, filters);
  const anySample = all.some((i) => i.sample);
  const [feature, ...rest] = items;

  return (
    <>
      <SrIceHero
        compact
        wrap="wide"
        crumbs={[{ label: caseWords.home, href: '/' }, { label: caseWords.crumb }]}
        {...(en ? { crumbLabel: 'Breadcrumb' } : {})}
        badge={<p className="text-[13px] font-extrabold text-sr-gold-ink">{t.kicker}</p>}
        title={t.h1}
        titleId="cs-title"
        lead={<p>{t.directAnswer}</p>}
        meta={
          <>
            <p>{t.hubNote}</p>
            <p>
              {caseWords.dataReportsLead}
              <Link href={`/${lang}/data-reports`} className={`relative font-bold text-sr-gold-ink underline underline-offset-4 after:absolute after:-inset-y-3 after:inset-x-0 after:content-[''] hover:text-sr-mulberry ${focusNavy}`}>
                {caseWords.dataReportsLink}
              </Link>
            </p>
          </>
        }
        aside={
          anySample ? (
            <p role="note" className="inline-flex max-w-[420px] items-start gap-2 rounded-[20px] border border-sr-saffron bg-white px-4 py-2 text-[13px] leading-[1.7] text-sr-ink">
              <span aria-hidden="true" className="mt-2 h-2 w-2 flex-none rounded-full bg-sr-gold-dark" />
              <span>
                <strong className="font-extrabold">{t.sampleTitle}.</strong> {t.sampleBody}
              </span>
            </p>
          ) : undefined
        }
      />

      {all.length > 0 && (
        <nav aria-label={t.filterLabel} className="scroll-mt-28 border-b border-sr-line-light bg-white px-[5.5%] py-3.5">
          <div className="mx-auto flex max-w-sr-wide flex-col gap-3.5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
            {routes.length > 1 && (
              <Group label={t.route}>
                <Chip href={caseIndexHref({ ...filters, route: null }, lang)} current={!filters.route}>
                  {t.all}
                </Chip>
                {routes.map((r) => (
                  <Chip key={r} href={caseIndexHref({ ...filters, route: r }, lang)} current={filters.route === r}>
                    {routeLabelFor(r, lang)}
                  </Chip>
                ))}
              </Group>
            )}
            <div className="flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
              {outcomes.length > 0 && (
                <Group label={t.outcome}>
                  <Chip href={caseIndexHref({ ...filters, outcome: null }, lang)} current={!filters.outcome}>
                    {t.all}
                  </Chip>
                  {outcomes.map((o) => (
                    <Chip key={o} href={caseIndexHref({ ...filters, outcome: o }, lang)} current={filters.outcome === o}>
                      <Shape outcome={o} />
                      {t.outcomeLabel[o]}
                    </Chip>
                  ))}
                </Group>
              )}
              <Group label={t.country}>
                <span aria-current="true" className="inline-flex min-h-11 items-center rounded-full border border-sr-mulberry bg-sr-mulberry px-4 text-[13px] font-extrabold text-sr-saffron">
                  {t.canada}
                </span>
                <span className="text-[12.5px] text-sr-ink-muted">{t.moreCountries}</span>
              </Group>
            </div>
          </div>
        </nav>
      )}

      <div className="bg-white px-[5.5%] pb-12 pt-7">
        <div className="mx-auto max-w-sr-wide">
          {all.length === 0 ? (
            <p className="text-sr-ink-muted">{t.empty}</p>
          ) : items.length === 0 ? (
            <div className="mx-auto max-w-[560px]">
              <SrEmptyState headingLevel={2} art="route" title={t.filteredEmpty} body={caseWords.emptyBody} action={{ label: t.clearFilters, href: `/${lang}/case-studies` }} />
            </div>
          ) : (
            <>
              {en ? <SrCaseFeature item={feature} lang="en" /> : <SrCaseFeature item={feature} />}
              {rest.length > 0 && (
                <section aria-labelledby="cs-other-title" className="mt-7">
                  <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-3">
                    <h2 id="cs-other-title" className="text-[17px] font-black text-sr-mulberry">
                      {caseWords.otherCases}
                    </h2>
                    <p className="flex items-center gap-2 text-[12.5px] font-bold text-sr-ink-muted">
                      <span aria-hidden="true" className="w-8 border-t-2 border-dashed border-sr-saffron" />
                      {t.count(items.length)}
                    </p>
                  </div>
                  <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {rest.map((item, i) => (
                      <li key={item.id}>
                        <Reveal delay={Math.min(i, 5) * 0.06} className="h-full">
                          {en ? <SrCaseCard item={item} showType={mixedTypes} lang="en" /> : <SrCaseCard item={item} showType={mixedTypes} />}
                        </Reveal>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {rest.length === 0 && (
                <p className="mt-4 text-[12.5px] font-bold text-sr-ink-muted">{t.count(items.length)}</p>
              )}
              {filtered && (
                <p className="mt-6">
                  <Link href={`/${lang}/case-studies`} className={`inline-flex min-h-11 items-center rounded-sm text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${focusNavy}`}>
                    {t.clearFilters}
                  </Link>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

