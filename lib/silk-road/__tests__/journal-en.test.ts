// ============================================================================
// The English v2 magazine (siteV2TemplateFor('en', 'blog')): the article body
// keeps the live English page's text, headings and links; the article page's
// heading outline is the live one; the English words carry no Persian; the
// Persian defaults are unchanged.
// ============================================================================
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { sanitizeHtml } from '@/lib/sanitize';
import { buildRelatedArticleBox } from '@/lib/blog';
import { applyCitations } from '@/lib/autopilot/evidence';
import { bodyText, normaliseBody } from '@/lib/silk-road/article-body';
import { enDate, minutesLabel, readPercentLabel, toJournalArticle } from '@/lib/silk-road/journal';
import { journalWords, journalWordsEn, journalWordsFor, journalDigits, forwardArrow, backArrow } from '@/components/silk-road/journal/ui';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => '/',
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));

const PERSIAN = /[؀-ۿ]/;

const RAW = `
<h2>Which route fits a SaaS founder?</h2>
<p>First paragraph with a <a href="https://www.canada.ca/en/immigration-refugees-citizenship.html">canada.ca</a> link [S1].</p>
<p>Second paragraph.</p>
<p>Third paragraph links to <a href="/en/pnp">the PNP hub</a>.</p>
<p>Fourth paragraph.</p>
<h3>Ontario</h3>
<ol><li>One</li><li>Two</li></ol>
<table><tr><th>Factor</th><th>Ontario</th></tr><tr><td>Investment</td><td>Varies</td></tr></table>
<div class="border-l-4 border-[#CCFF00] p-4">A callout.</div>
`;

/** The live English pipeline: citations, the related box after the 3rd paragraph, then sanitizeHtml. */
function liveEnglish(): string {
  const pack = { items: [{ ref: 'S1', title: 'IRCC', url: 'https://www.canada.ca/en/immigration-refugees-citizenship.html', locator: 'Home', publishedAt: '2026-09-01T00:00:00Z' }] };
  const cited = applyCitations(RAW, pack as never, 'en').html;
  const $ = cheerio.load(cited, null, false);
  $('p').eq(2).after(buildRelatedArticleBox({ locale: 'en', isRtl: false, article: { slug: 'next', title: 'Next article', excerpt: 'Its summary' } }));
  return sanitizeHtml($.html());
}

const text = (html: string) => cheerio.load(html, null, false).root().text().replace(/\s+/g, ' ').trim();
const headings = (html: string) => cheerio.load(html, null, false)('h1,h2,h3,h4').map((_, el) => `${el.tagName}:${cheerio.load(el)('*').first().text().trim()}`).get();
const hrefs = (html: string) => cheerio.load(html, null, false)('a[href]').map((_, el) => el.attribs.href).get();

describe('normaliseBody, English', () => {
  const live = liveEnglish();
  const out = normaliseBody(live, { locale: 'en' });

  it('keeps every word of the live body, the sources block included', () => {
    expect(bodyText(out.html)).toBe(text(live));
    expect(out.sources).toBeNull();
    expect(out.html).toContain('id="src-1"');
  });

  it('keeps every heading, in order, and every link, in order', () => {
    expect(headings(out.html)).toEqual(headings(live));
    expect(hrefs(out.html)).toEqual(hrefs(live));
  });

  it('adds no marks to links and no Persian anywhere', () => {
    expect(out.html).not.toContain('data-sr-added');
    expect(out.html).not.toContain('<bdi');
    expect(out.html).not.toMatch(PERSIAN);
  });

  it('recognises the live English related box and the tables, callouts and lists', () => {
    expect(out.html).toContain('data-sr="related"');
    expect(out.html).toContain('aria-label="Recommended reading"');
    expect(out.html).toContain('aria-label="Table"');
    expect(out.html).toContain('data-sr="note"');
    expect(out.toc.map((t) => t.text)).toEqual(['Which route fits a SaaS founder?', 'Sources']);
  });

  it('leaves the Persian default as it was: external links marked (sources: article-body.test.ts)', () => {
    const fa = normaliseBody(live);
    expect(fa.html).toContain('data-sr-added');
  });
});

describe('English magazine words and helpers', () => {
  it('has a value for every Persian key, none of them Persian', () => {
    expect(Object.keys(journalWordsEn).sort()).toEqual(Object.keys(journalWords).sort());
    const flat = JSON.stringify(journalWordsEn, (_k, v) => (typeof v === 'function' ? v('7', '8') : v));
    expect(flat).not.toMatch(PERSIAN);
  });

  it('keeps the live English page words', () => {
    expect(journalWordsEn.title).toBe('The Journal');
    expect(journalWordsEn.journalCrumb).toBe('Journal');
    expect(journalWordsEn.faq).toBe('Frequently asked questions');
    expect(journalWordsEn.shortAnswer).toBe('Key takeaway');
    expect(journalWordsEn.contactTitle).toBe('Ready to architect your startup path?');
    expect(journalWordsEn.serviceButton).toBe('View Service Details');
  });

  it('picks words, digits and arrows by locale, Persian by default', () => {
    expect(journalWordsFor()).toBe(journalWords);
    expect(journalWordsFor('en')).toBe(journalWordsEn);
    expect(journalDigits('en')(12)).toBe('12');
    expect(journalDigits()(12)).toBe('۱۲');
    expect([forwardArrow('en'), backArrow('en')]).toEqual(['→', '←']);
    expect([forwardArrow(), backArrow()]).toEqual(['←', '→']);
  });

  it('formats cards in English: live reading time, the category name, an English date', () => {
    expect(minutesLabel(5, 'en')).toBe('5 min read');
    expect(minutesLabel(5)).toBe('۵ دقیقه');
    expect(readPercentLabel(0.5, 'en')).toBe('50%');
    expect(enDate('2026-09-05T12:00:00Z', 'long')).toBe('September 5, 2026');
    const row = { id: '1', slug: 's', title: 'T', excerpt: null, content: 'a b c', coverImage: null, createdAt: '2026-09-05T12:00:00Z', category: { slug: 'canada-pnp', name: 'Canada PNP' } };
    const en = toJournalArticle(row, 'en');
    expect(en.category?.label).toBe('Canada PNP');
    expect(en.date).toBe('Sep 5, 2026');
    expect(toJournalArticle(row).date).toMatch(PERSIAN);
  });
});

describe('SrArticle, English', () => {
  it('renders the live heading outline and no Persian', async () => {
    const { default: SrArticle } = await import('@/components/silk-road/journal/SrArticle');
    const body = normaliseBody(liveEnglish(), { locale: 'en' });
    const html = renderToStaticMarkup(
      React.createElement(SrArticle, {
        locale: 'en',
        article: {
          slug: 's',
          title: 'An English article',
          coverImage: null,
          category: { slug: 'canada-pnp', label: 'Canada PNP' },
          createdAt: new Date('2026-09-05'),
          updatedAt: new Date('2026-09-06'),
          date: 'September 5, 2026',
          iso: '2026-09-05',
          updatedDate: 'September 6, 2026',
          updatedIso: '2026-09-06',
          readingTime: '3 min read',
          keyTakeaway: 'The short answer.',
          tags: [{ id: 't', name: 'PNP' }],
          faqs: [{ q: 'A question?', a: 'An answer.' }],
        },
        body,
        structuredData: [],
        reviewer: null,
        facts: [{ label: 'Article Level', value: 'Beginner' }],
        suv: false,
        service: { path: '/en/services', title: 'A service', desc: 'What it does.' },
        related: [],
        guide: null,
        canonicalUrl: 'https://visaroads.com/en/blog/s',
        appCard: { title: '', body: '', cta: '', dismiss: '', ios: '', android: '' } as never,
      }),
    );
    const outline = headings(html);
    expect(outline).toEqual([
      'h1:An English article',
      'h2:Which route fits a SaaS founder?',
      'h3:Ontario',
      'h2:Sources',
      'h2:Frequently asked questions',
      'h4:Tags',
      'h3:A service',
      'h3:Ready to architect your startup path?',
    ]);
    expect(html).toContain('Back to Journal');
    expect(html).toContain('Article Quick Facts');
    expect(html).toContain('View Service Details');
    expect(html).toContain('href="/contact"');
    expect(html).not.toMatch(PERSIAN);
  });
});

describe('English magazine index and category (SrJournalEn)', () => {
  const card = (n: number) => ({ id: `a${n}`, slug: `s${n}`, title: `Title ${n}`, excerpt: `Excerpt ${n}`, coverImage: null, category: { slug: 'policy', name: 'Policy' }, readingTime: '3 min read' });

  it('keeps the live index outline, words, links and pagination; no Persian', async () => {
    const { SrJournalIndexEn } = await import('@/components/silk-road/journal/SrJournalEn');
    const html = renderToStaticMarkup(
      React.createElement(SrJournalIndexEn, {
        jsonLd: null,
        categories: [{ id: 'c', slug: 'policy', name: 'Policy' }],
        page: 2,
        totalPages: 3,
        totalCount: 14,
        featured: card(0),
        grid: [card(1), card(2)],
        pageHref: (p: number) => `/blog?page=${p}`,
      }),
    );
    expect(headings(html)).toEqual(['h1:The Journal', 'h2:Title 0', 'h3:Latest Publications', 'h4:Title 1', 'h4:Title 2']);
    for (const h of ['/blog', '/blog/category/policy', '/blog/s0', '/blog/s1', '/blog/s2', '/blog?page=1', '/blog?page=3']) expect(hrefs(html)).toContain(h);
    expect(html).toContain('Page 2 of 3');
    expect(html).toContain('action="/en/blog"');
    expect(html).toContain('Insights, step-by-step guides, and regulatory updates on global startup visas and mobility.');
    expect(html).not.toMatch(PERSIAN);
  });

  it('says the live empty state and never links to "#"', async () => {
    const { SrJournalIndexEn } = await import('@/components/silk-road/journal/SrJournalEn');
    const html = renderToStaticMarkup(
      React.createElement(SrJournalIndexEn, { jsonLd: null, categories: [], searchQuery: 'zz', page: 1, totalPages: 1, totalCount: 0, featured: null, grid: [], pageHref: () => '/blog' }),
    );
    expect(html).toContain('No articles found in this category.');
    expect(html).toContain('value="zz"');
    expect(hrefs(html)).not.toContain('#');
  });

  it('keeps the live category page: h1 name, count, h2 cards, back link', async () => {
    const { SrCategoryEn } = await import('@/components/silk-road/journal/SrJournalEn');
    const html = renderToStaticMarkup(React.createElement(SrCategoryEn, { jsonLd: null, name: 'Policy', articles: [card(1)] }));
    expect(headings(html)).toEqual(['h1:Policy', 'h2:Title 1']);
    expect(html).toContain('1 article found.');
    expect(html).toContain('Collection Archive');
    expect(html).toContain('Back to Journal');
    expect(hrefs(html)).toEqual(['/blog', '/blog/s1']);
    const empty = renderToStaticMarkup(React.createElement(SrCategoryEn, { jsonLd: null, name: 'Policy', articles: [] }));
    expect(empty).toContain('No articles have been published in this collection yet.');
  });

  it('branches only for English with the blog template on, after the live JSON-LD is built', () => {
    for (const f of ['app/[locale]/(public)/blog/page.tsx', 'app/[locale]/(public)/blog/category/[slug]/page.tsx']) {
      const src = readFileSync(f, 'utf8');
      const branch = src.indexOf("if (locale === 'en' && siteV2TemplateFor(locale, 'blog')) {");
      expect(branch).toBeGreaterThan(src.indexOf('const jsonLd = ('));
      expect(src.slice(branch, branch + 1200)).toContain('jsonLd={jsonLd}');
    }
    // English metadata keeps the Persian-only switch (sort, ?q canonicals unchanged for /en).
    expect(readFileSync('app/[locale]/(public)/blog/page.tsx', 'utf8')).toContain("(siteV2For(locale) && query.sort)");
  });
});
