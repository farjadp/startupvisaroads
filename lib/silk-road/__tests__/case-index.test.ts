import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CaseListItem, PublicClaim } from '@/lib/case-studies/public';

const claim = (id: string, kind: string, text: string, quote = 'Q'): PublicClaim => ({ id, kind, text, paras: [1], quote });

const item = (over: Partial<CaseListItem>): CaseListItem => ({
  id: over.slug ?? 'x',
  groupKey: 'g',
  locale: 'fa',
  slug: 'study-permit-2026-fc-1',
  type: 'FC_DECISION',
  title: 'عنوان پرونده',
  citation: '2026 FC 1',
  route: 'study-permit',
  outcome: 'allowed',
  decisionDate: new Date('2026-12-01T00:00:00Z'),
  publishedAt: new Date('2026-12-02T00:00:00Z'),
  lesson: 'درس',
  steps: { facts: 'ماجرای پرونده', held: 'حکم پرونده' },
  sample: false,
  ...over,
});

const ALL = [
  item({ slug: 'express-entry-2026-fc-1504', lesson: 'درس نخست پرونده', route: 'express-entry', outcome: 'dismissed' }),
  item({ slug: 'study-permit-2026-fc-1491', lesson: 'درس دوم پرونده', route: 'study-permit', outcome: 'allowed' }),
  item({ slug: 'work-permit-2026-fc-1436', lesson: 'درس سوم پرونده', route: 'work-permit', outcome: 'mandamus_granted' }),
];

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/lib/case-studies/public', async (orig) => {
  const real = await orig<typeof import('@/lib/case-studies/public')>();
  return { ...real, listPublished: vi.fn(async () => ALL), countPublished: vi.fn(async () => 3) };
});

describe('caseSteps (spec 13 §4)', () => {
  it('takes the first fact and holding text for a court case, never a quote', async () => {
    const { caseSteps } = await import('@/lib/case-studies/public');
    const claims = [claim('c1', 'issue', 'پرسش'), claim('c2', 'fact', 'واقعه یک', 'SECRET'), claim('c3', 'fact', 'واقعه دو'), claim('c4', 'holding', 'حکم')];
    expect(caseSteps(claims, 'FC_DECISION')).toEqual({ facts: 'واقعه یک', held: 'حکم' });
    expect(JSON.stringify(caseSteps(claims, 'FC_DECISION'))).not.toContain('SECRET');
  });
  it('uses problem / action for a client case and null when absent', async () => {
    const { caseSteps } = await import('@/lib/case-studies/public');
    expect(caseSteps([claim('a', 'problem', 'مشکل')], 'CLIENT_CASE')).toEqual({ facts: 'مشکل', held: null });
    expect(caseSteps([], 'FC_DECISION')).toEqual({ facts: null, held: null });
  });
});

describe('featureSteps (spec 13 §5c)', () => {
  it('labels court steps ماجرا / حکم دادگاه / نتیجه with the legal outcome wording', async () => {
    const { featureSteps } = await import('@/components/silk-road/cases/SrCaseFeature');
    const s = featureSteps(item({ outcome: 'allowed' }));
    expect(s.map((x) => x.title)).toEqual(['ماجرا', 'حکم دادگاه', 'نتیجه']);
    expect(s[2].lines).toHaveLength(2);
    expect(JSON.stringify(s)).not.toContain('ویزارودز');
  });
  it('drops empty steps and the note when the outcome has none', async () => {
    const { featureSteps } = await import('@/components/silk-road/cases/SrCaseFeature');
    const s = featureSteps(item({ outcome: 'dismissed', steps: { facts: null, held: 'حکم' } }));
    expect(s.map((x) => x.title)).toEqual(['حکم دادگاه', 'نتیجه']);
    expect(s[1].lines).toHaveLength(1);
  });
});

describe('SrCaseIndex', () => {
  it('derives routes, outcomes and the filtered list as the live CaseIndex does', async () => {
    const { deriveIndex, caseIndexHref } = await import('@/components/silk-road/cases/SrCaseIndex');
    const d = deriveIndex(ALL, { route: 'study-permit', outcome: null });
    expect(d.routes).toEqual(['express-entry', 'study-permit', 'work-permit']);
    expect(d.outcomes).toEqual(['allowed', 'dismissed', 'mandamus_granted']);
    expect(d.items.map((i) => i.slug)).toEqual(['study-permit-2026-fc-1491']);
    expect(caseIndexHref({ route: 'work-permit', outcome: 'allowed' })).toBe('/fa/case-studies?route=work-permit&outcome=allowed');
  });
  it('names express-entry in Persian inside v2 only; the live ROUTES is unchanged', async () => {
    const { routeLabelFa } = await import('@/components/silk-road/cases/words');
    const { routeLabel } = await import('@/components/case-studies/copy');
    expect(routeLabelFa('express-entry')).toBe('اکسپرس انتری');
    expect(routeLabel('express-entry', 'fa')).toBe('Express entry');
  });
  it('renders every case link, one h1, h2 then h3, and the tab panels in the HTML', async () => {
    const { default: SrCaseIndex } = await import('@/components/silk-road/cases/SrCaseIndex');
    const html = renderToStaticMarkup(React.createElement(SrCaseIndex, { all: ALL, filters: { route: null, outcome: null } }));
    for (const i of ALL) expect(html).toContain(`href="/fa/case-studies/${i.slug}"`);
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html.indexOf('<h2')).toBeLessThan(html.indexOf('<h3'));
    expect(html).toContain('id="cs-feat-panel-3"');
    expect(html).toMatch(/id="cs-feat-panel-2"[^>]*hidden=""/);
    expect(html).not.toContain('aria-live');
    // QA 14 Dec: closed panels take no tab stop; only the open one is focusable.
    expect(html.match(/role="tabpanel"[^>]*tabindex="0"/g)).toHaveLength(1);
    expect(html).toMatch(/id="cs-feat-panel-2"[^>]*tabindex="-1"/);
    // SEO gate: every case's one-line lesson is in the HTML, the featured one too.
    for (const i of ALL) if (i.lesson) expect(html).toContain(i.lesson);
  });
  it('shows the empty state with a link back when a filter matches nothing', async () => {
    const { default: SrCaseIndex } = await import('@/components/silk-road/cases/SrCaseIndex');
    const html = renderToStaticMarkup(React.createElement(SrCaseIndex, { all: ALL, filters: { route: 'study-permit', outcome: 'dismissed' } }));
    expect(html).toContain('هنوز پرونده‌ای با این فیلترها نداریم.');
    expect(html).toContain('href="/fa/case-studies"');
    expect(html).not.toContain('cs-feature-title');
  });
});

describe('/fa/case-studies with v2 off renders the live page', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  const render = async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/case-studies/page');
    const el = await Page({ params: Promise.resolve({ locale: 'fa' }), searchParams: Promise.resolve({}) });
    return renderToStaticMarkup(el);
  };
  it('is byte-for-byte the live CaseIndex with the switch off', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const { default: CaseIndex } = await import('@/components/case-studies/CaseIndex');
    const live = renderToStaticMarkup(React.createElement(CaseIndex, { lang: 'fa', all: ALL, filters: { route: null, outcome: null } }));
    const html = await render();
    expect(html.endsWith(live)).toBe(true);
    expect(html).not.toContain('cs-feature-title');
  });
  it('renders the Silk index with the switch on', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    expect(await render()).toContain('cs-feature-title');
  });
});
