// ============================================================================
// The English v2 case pages (siteV2TemplateFor('en', 'cases')): off, the
// live English pages byte for byte; on, the Silk views with the live English
// words, /en links, English dates and digits, the same JSON-LD and no
// Persian. The Persian defaults are covered by case-index / case-view tests.
// ============================================================================
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CaseListItem, PublicCase, PublicClaim } from '@/lib/case-studies/public';

const PERSIAN = /[؀-ۿ]/;
const claim = (id: string, kind: string, text: string, quote = 'QUOTE ' + id): PublicClaim => ({ id, kind, text, paras: [12], quote });

const CASE: PublicCase = {
  id: 'c1',
  groupKey: 'g',
  locale: 'en',
  slug: 'study-permit-2026-fc-1491',
  type: 'FC_DECISION',
  title: 'Study permit refusal sent back',
  excerpt: 'Summary',
  keyTakeaway: 'In one line',
  court: 'Federal Court',
  citation: '2026 FC 1491',
  decisionDate: new Date('2026-11-20T00:00:00Z'),
  route: 'study-permit',
  country: 'CA',
  outcome: 'allowed',
  officialUrl: 'https://decisions.fct-cf.gc.ca/fc-cf/decisions/en/item/1/index.do',
  certifiedQuestion: null,
  claims: [claim('f1', 'fact', 'Fact one'), claim('f2', 'fact', 'Fact two'), claim('i1', 'issue', 'The issue'), claim('h1', 'holding', 'The holding')],
  lessons: [{ text: 'Lesson one', claim: null, href: '/canada-startup-visa' }],
  faq: [{ question: 'Question one?', answer: 'Answer one' }],
  sample: false,
  publishedAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
};

const item = (over: Partial<CaseListItem>): CaseListItem => ({
  id: over.slug ?? 'x',
  groupKey: 'g',
  locale: 'en',
  slug: 'study-permit-2026-fc-1',
  type: 'FC_DECISION',
  title: 'A case',
  citation: '2026 FC 1',
  route: 'study-permit',
  outcome: 'allowed',
  decisionDate: new Date('2026-12-01T00:00:00Z'),
  publishedAt: new Date('2026-12-02T00:00:00Z'),
  lesson: 'A lesson',
  steps: { facts: 'What happened', held: 'What the Court held' },
  sample: false,
  ...over,
});
const ALL = [
  item({ slug: 'express-entry-2026-fc-1504', lesson: 'First lesson', route: 'express-entry', outcome: 'dismissed' }),
  item({ slug: 'study-permit-2026-fc-1491', lesson: 'Second lesson', route: 'study-permit', outcome: 'allowed' }),
  item({ slug: 'work-permit-2026-fc-1436', lesson: 'Third lesson', route: 'work-permit', outcome: 'mandamus_granted' }),
];

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/lib/case-studies/public', async (orig) => {
  const real = await orig<typeof import('@/lib/case-studies/public')>();
  return {
    ...real,
    listPublished: vi.fn(async () => ALL),
    countPublished: vi.fn(async () => 3),
    getPublished: vi.fn(async () => CASE),
    findRedirectTarget: vi.fn(async () => null),
    getPair: vi.fn(async () => null),
  };
});

// The English template list is code (EN_V2_TEMPLATES); the tests flip it here.
let enCases = false;
vi.mock('@/lib/silk-road/site-v2', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/silk-road/site-v2')>();
  return {
    ...actual,
    siteV2TemplateFor: (locale: string, template: Parameters<typeof actual.siteV2TemplateFor>[1], env: Record<string, string | undefined> = process.env) =>
      actual.siteV2TemplateFor(locale, template, env, new Set(enCases ? ['cases' as const] : [])),
  };
});

const prev = { v2: process.env.NEXT_PUBLIC_SITE_V2, locales: process.env.NEXT_PUBLIC_SITE_V2_LOCALES };
afterEach(() => {
  process.env.NEXT_PUBLIC_SITE_V2 = prev.v2;
  process.env.NEXT_PUBLIC_SITE_V2_LOCALES = prev.locales;
  enCases = false;
});
const shellOn = () => {
  process.env.NEXT_PUBLIC_SITE_V2 = '1';
  process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
};
const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');
const ld = (s: string) => s.slice(0, s.indexOf('</script>'));

describe('/en/case-studies', () => {
  const render = async (searchParams: Record<string, string> = {}) => {
    const { default: Page } = await import('@/app/[locale]/(public)/case-studies/page');
    return renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'en' }), searchParams: Promise.resolve(searchParams) }));
  };

  it('is the live English CaseIndex while cases is not in the English list', async () => {
    shellOn();
    const { default: CaseIndex } = await import('@/components/case-studies/CaseIndex');
    const live = renderToStaticMarkup(React.createElement(CaseIndex, { lang: 'en', all: ALL, filters: { route: null, outcome: null } }));
    const html = await render();
    expect(html.endsWith(live)).toBe(true);
    expect(html).not.toContain('cs-feature-title');
  });

  it('renders the Silk index in English when on: /en links, English labels, no Persian', async () => {
    shellOn();
    enCases = true;
    const off = await (async () => {
      enCases = false;
      return render();
    })();
    enCases = true;
    const html = await render();
    expect(ld(html)).toBe(ld(off));
    expect(html).toContain('cs-feature-title');
    for (const i of ALL) expect(html).toContain(`href="/en/case-studies/${i.slug}"`);
    for (const i of ALL) expect(html).toContain(i.lesson as string);
    expect(html).toContain('href="/en/case-studies?route=work-permit"');
    expect(html).toContain('href="/en/data-reports"');
    expect(html).toContain('Looking for statistics rather than rulings? ');
    expect(html).toContain('Read the full analysis');
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html.replace(/<script[\s\S]*?<\/script>/g, '')).not.toMatch(PERSIAN);
  });

  it('keeps the Persian links and words by default', async () => {
    const { caseIndexHref } = await import('@/components/silk-road/cases/SrCaseIndex');
    const { featureSteps } = await import('@/components/silk-road/cases/SrCaseFeature');
    expect(caseIndexHref({ route: 'work-permit', outcome: null })).toBe('/fa/case-studies?route=work-permit');
    expect(caseIndexHref({ route: 'work-permit', outcome: null }, 'en')).toBe('/en/case-studies?route=work-permit');
    expect(featureSteps(ALL[1]).map((s) => s.title)).toEqual(['ماجرا', 'حکم دادگاه', 'نتیجه']);
    expect(featureSteps(ALL[1], 'en').map((s) => s.title)).toEqual(['Facts', 'What the Court held', 'Outcome']);
  });
});

describe('/en/case-studies/[slug]', () => {
  const render = async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/case-studies/[slug]/page');
    return norm(renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'en', slug: CASE.slug }) })));
  };

  it('is the live English CaseView while cases is not in the English list', async () => {
    shellOn();
    const { default: CaseView } = await import('@/components/case-studies/CaseView');
    const live = norm(renderToStaticMarkup(React.createElement(CaseView, { c: CASE })));
    expect((await render()).endsWith(live)).toBe(true);
  });

  it('renders SrCaseView in English when on: same JSON-LD and h2s, English court and dates, no Persian', async () => {
    shellOn();
    const off = await render();
    enCases = true;
    const on = await render();
    expect(ld(on)).toBe(ld(off));
    const h2 = (s: string) => [...s.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')).filter((t) => /^\d\d/.test(t));
    expect(h2(on)).toEqual(h2(off));
    expect(on).toContain('cs-slip');
    expect(on).toContain('Question 1');
    expect(on).toContain('Federal Court');
    expect(on).toContain('November 20, 2026');
    expect(on).toContain('href="/en/case-studies"');
    expect(on).toContain('href="/en/canada-startup-visa"');
    expect(on).toContain(' (opens in a new tab)');
    expect(on).not.toContain('href="/fa');
    expect(on.replace(/<script[\s\S]*?<\/script>/g, '')).not.toMatch(PERSIAN);
  });
});
