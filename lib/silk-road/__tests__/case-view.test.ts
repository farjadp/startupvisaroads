import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CaseListItem, PublicCase, PublicClaim } from '@/lib/case-studies/public';

const claim = (id: string, kind: string, text: string, quote = 'QUOTE ' + id): PublicClaim => ({ id, kind, text, paras: [12], quote });

const CASE: PublicCase = {
  id: 'c1',
  groupKey: 'g',
  locale: 'fa',
  slug: 'study-permit-2026-fc-1491',
  type: 'FC_DECISION',
  title: 'عنوان پرونده',
  excerpt: 'خلاصه',
  keyTakeaway: 'در یک جمله',
  court: 'Federal Court',
  citation: '2026 FC 1491',
  decisionDate: new Date('2026-11-20T00:00:00Z'),
  route: 'study-permit',
  country: 'CA',
  outcome: 'allowed',
  officialUrl: 'https://decisions.fct-cf.gc.ca/fc-cf/decisions/en/item/1/index.do',
  certifiedQuestion: null,
  claims: [
    claim('f1', 'fact', 'واقعه یک'),
    claim('f2', 'fact', 'واقعه دو'),
    claim('f3', 'fact', 'واقعه سه'),
    claim('f4', 'fact', 'واقعه چهار'),
    claim('i1', 'issue', 'پرسش'),
    claim('h1', 'holding', 'حکم'),
  ],
  lessons: [{ text: 'درس یک', claim: null, href: '/canada-startup-visa' }],
  faq: [{ question: 'پرسش یک؟', answer: 'پاسخ یک' }],
  sample: false,
  publishedAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
};

const related: CaseListItem[] = [
  {
    id: 'r1',
    groupKey: 'g2',
    locale: 'fa',
    slug: 'study-permit-2026-fc-1445',
    type: 'FC_DECISION',
    title: 'پرونده دیگر',
    citation: '2026 FC 1445',
    route: 'study-permit',
    outcome: 'mandamus_granted',
    decisionDate: new Date('2026-11-01T00:00:00Z'),
    publishedAt: new Date('2026-11-02T00:00:00Z'),
    lesson: null,
    steps: { facts: null, held: null },
    sample: false,
  },
];

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/lib/case-studies/public', async (orig) => {
  const real = await orig<typeof import('@/lib/case-studies/public')>();
  return {
    ...real,
    getPublished: vi.fn(async () => CASE),
    findRedirectTarget: vi.fn(async () => null),
    getPair: vi.fn(async () => null),
    listPublished: vi.fn(async () => [{ ...related[0], slug: CASE.slug, id: 'self' }, ...related]),
  };
});

describe('sectionsFor / claimChunks (shared by both views)', () => {
  it('groups court claims into facts / issue / held / erred and chunks by three', async () => {
    const { sectionsFor, claimChunks } = await import('@/lib/case-studies/sections');
    const s = sectionsFor(CASE, 'fa');
    expect(s.map((x) => x.key)).toEqual(['facts', 'issue', 'held', 'erred']);
    expect(s[3].claims).toHaveLength(0);
    expect(claimChunks(s[0].claims).map((c) => c.length)).toEqual([3, 1]);
  });
});

describe('SrCaseView (spec 14)', () => {
  const html = async () => {
    const { default: SrCaseView } = await import('@/components/silk-road/cases/SrCaseView');
    return renderToStaticMarkup(React.createElement(SrCaseView, { c: CASE, related }));
  };
  it('keeps the live h1/h2 text and ids, skips empty sections and numbers on', async () => {
    const out = await html();
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out).toContain('id="cs-facts"');
    expect(out).toContain('id="cs-held"');
    expect(out).not.toContain('id="cs-erred"');
    expect(out).toMatch(/id="cs-lessons"[^>]*>.*?۰۴/);
    expect(out).toMatch(/id="cs-faq"[^>]*>.*?۰۵/);
  });
  it('shows the outcome note, crumb ends on the citation, no sticky slip', async () => {
    const out = await html();
    expect(out).toContain('role="note"');
    expect(out).toContain('aria-current="page"');
    expect(out).toContain('2026 FC 1491');
    expect(out).not.toContain('sticky');
  });
  it('quotes stay behind the chip: closed and hidden in the server HTML', async () => {
    const out = await html();
    expect(out).toContain('aria-expanded="false"');
    const at = out.indexOf('QUOTE f1');
    expect(at).toBeGreaterThan(-1);
    expect(out.lastIndexOf('hidden=""', at)).toBeGreaterThan(out.lastIndexOf('</button>', at) - 400);
  });
  it('renders lessons and FAQ stacked (no tabs), related cards and the source box', async () => {
    const out = await html();
    expect(out).not.toContain('role="tablist"');
    expect(out).toContain('پرسش یک؟');
    expect(out).toContain('/fa/canada-startup-visa');
    expect(out).toContain('href="/fa/case-studies/study-permit-2026-fc-1445"');
    expect(out).toContain('دادگاه فدرال کانادا');
    expect(out).toContain('data-track="case_official"');
  });
});

describe('/fa/case-studies/[slug] with v2 off renders the live page', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  const render = async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/case-studies/[slug]/page');
    const el = await Page({ params: Promise.resolve({ locale: 'fa', slug: CASE.slug }) });
    return renderToStaticMarkup(el);
  };
  it('is byte-for-byte the live CaseView after the JSON-LD with the switch off', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const { default: CaseView } = await import('@/components/case-studies/CaseView');
    // useId values depend on tree position; everything else must match byte for byte.
    const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');
    const live = norm(renderToStaticMarkup(React.createElement(CaseView, { c: CASE })));
    const out = norm(await render());
    expect(out.endsWith(live)).toBe(true);
    expect(out).toContain('application/ld+json');
  });
  it('renders SrCaseView with related cases (self excluded) when on, JSON-LD unchanged', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const off = await render();
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const on = await render();
    const ld = (s: string) => s.slice(0, s.indexOf('</script>'));
    expect(ld(on)).toBe(ld(off));
    expect(on).toContain('cs-slip');
    expect(on.match(/href="\/fa\/case-studies\/study-permit-2026-fc-1491"/g)).toBeNull();
  });
});
