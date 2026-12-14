// The v2 article normaliser on real stored articles (production HTML of three
// autopilot articles, base64 images shortened to a stub; the hand-written
// ENISA agent article's payload). Text equality is the contract: the
// normaliser may restyle and re-tag, never change what the article says.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { sanitizeHtml } from '@/lib/sanitize';
import { buildRelatedArticleBox } from '@/lib/blog';
import { applyCitations } from '@/lib/autopilot/evidence';
import { bodyText, headingSlug, isOwnHost, normaliseBody, RESERVED_IDS } from '@/lib/silk-road/article-body';

const DIR = path.join(__dirname, 'fixtures/article-body');
const fixtures = readdirSync(DIR).filter((f) => f.endsWith('.html'));
const load = (f: string) => readFileSync(path.join(DIR, f), 'utf8');

/** What the live page renders before v2: the related box after the 3rd paragraph, then sanitizeHtml. */
function livePipeline(raw: string): string {
  const $ = cheerio.load(raw, null, false);
  const box = buildRelatedArticleBox({ locale: 'fa', isRtl: true, article: { slug: 'x', title: 'مقاله‌ی مرتبط', excerpt: 'خلاصه' } });
  const ps = $('p');
  if (ps.length > 3) ps.eq(2).after(box);
  else $.root().append(box);
  return sanitizeHtml($.html());
}

describe('normaliseBody on real articles', () => {
  it('has four fixtures', () => expect(fixtures.length).toBe(4));

  for (const f of fixtures) {
    describe(f, () => {
      const safe = livePipeline(load(f));
      const out = normaliseBody(safe);

      it('keeps the text exactly (sources block aside)', () => {
        expect(bodyText(out.html)).toBe(bodyText(safe));
      });

      it('leaves no legacy class or style outside SVG and the number figure', () => {
        const $ = cheerio.load(out.html, null, false);
        const bad = $('[class],[style]').filter((_, el) => !$(el).closest('svg').length && !$(el).closest('[data-number-figure]').length && $(el).attr('data-sr-added') === undefined);
        expect(bad.length).toBe(0);
        expect(out.html).not.toMatch(/#CCFF00|#1a1a1a/i);
      });

      it('gives every h2/h3 a unique id, never a reserved one, and lists the h2s', () => {
        const $ = cheerio.load(out.html, null, false);
        const ids = $('[id]').map((_, el) => $(el).attr('id')).get();
        expect(new Set(ids).size).toBe(ids.length);
        $('h2, h3').each((_, el) => {
          const id = $(el).attr('id')!;
          expect(id).toBeTruthy();
          expect(RESERVED_IDS).not.toContain(id);
          expect(id).not.toMatch(/^(faq-|src-)/);
        });
        expect(out.toc.map((t) => t.text)).toEqual($('h2').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get());
        expect(out.toc.length).toBeGreaterThanOrEqual(3);
      });

      it('turns the live related box into the silk aside with the same label and link', () => {
        const $ = cheerio.load(out.html, null, false);
        const aside = $('aside[data-sr="related"]');
        expect(aside.length).toBe(1);
        expect(aside.find('[data-sr="related-label"]').text()).toBe('مطالعه پیشنهادی');
        expect(aside.find('a').attr('href')).toBe('/fa/blog/x');
      });

      it('is stable: ids do not change on a second render', () => {
        expect(normaliseBody(safe).toc).toEqual(out.toc);
      });
    });
  }

  it('wraps tables in a keyboard-scrollable region and marks callouts and figures', () => {
    const out = normaliseBody(livePipeline(load('difference-between-startup-mentor-and-immigration-agency.html')));
    const $ = cheerio.load(out.html, null, false);
    expect($('[data-sr="table"][role="region"][tabindex="0"] > table').length).toBe(1);
    expect($('[data-sr="note"]').length).toBe(1);
    expect($('figure[data-sr="figure"]').length).toBe(2);
    expect($('[data-sr="figure-scroll"] svg').length).toBe(1);
  });

  it('wraps Latin runs in <bdi> and marks external links without changing text', () => {
    const out = normaliseBody(livePipeline(load('enisa-startup-certification-vs-entrepreneur-permit-fa.html')));
    expect(out.html).toContain('<bdi dir="ltr">ENISA</bdi>');
    const $ = cheerio.load(out.html, null, false);
    $('a[href^="http"]').each((_, a) => expect($(a).find('[data-sr-added]').length).toBe(isOwnHost($(a).attr('href') ?? '') ? 0 : 2));
    expect($('a bdi').length).toBe(0);
  });

  it("keeps a Latin name with an apostrophe in one bdi (QA: «Newfoundland and Labrador's Office»)", () => {
    for (const q of ["'", '’']) {
      const out = normaliseBody(`<p>دفتر Newfoundland and Labrador${q}s Office پاسخ داد.</p>`);
      expect(out.html).toContain(`<bdi dir="ltr">Newfoundland and Labrador${q}s Office</bdi>`);
    }
  });

  it('does not mark absolute links to the site itself as external (magazine SEO gate)', () => {
    const prev = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://staging.visaroads.test';
    try {
      const out = normaliseBody(
        '<p><a href="https://visaroads.com/fa/pricing">الف</a> <a href="https://www.visaroads.com/fa">ب</a> <a href="https://staging.visaroads.test/fa">پ</a> <a href="https://www.canada.ca/x">ت</a></p>',
      );
      const $ = cheerio.load(out.html, null, false);
      const added = $('a').map((_, a) => $(a).find('[data-sr-added]').length).get();
      expect(added).toEqual([0, 0, 0, 2]);
      expect(isOwnHost('https://notvisaroads.com/x')).toBe(false);
      expect(isOwnHost('not a url')).toBe(false);
    } finally {
      process.env.NEXT_PUBLIC_SITE_URL = prev;
    }
  });
});

describe('sources block (applyCitations output on a real article)', () => {
  const raw = load('how-to-choose-biometric-location-for-iranian-startup-visa.html').replace('</p>', ' [S1]</p>');
  const pack = { items: [{ ref: 'S1', title: 'IRCC — Biometrics', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics.html', locator: 'Who needs to give', publishedAt: '2026-09-01T00:00:00Z' }] };
  const cited = applyCitations(raw, pack as never, 'fa').html;
  const out = normaliseBody(sanitizeHtml(cited));

  it('is extracted with its note, ids and links, and leaves the body', () => {
    expect(out.sources?.note).toBe('ارقام این مقاله از منابع زیر است. مرجع رسمی ممکن است آن‌ها را تغییر دهد؛ پیش از اقدام بررسی کنید.');
    expect(out.sources?.items.map((i) => i.id)).toEqual(['src-1']);
    expect(out.sources?.items[0].html).toContain('href="https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics.html"');
    expect(out.sources?.items[0].html).toContain('data-sr="where"');
    expect(out.html).not.toContain('id="src-1"');
    expect(out.html).toContain('href="#src-1"');
    expect(out.toc.map((t) => t.text)).not.toContain('منابع');
  });
});

describe('headingSlug', () => {
  it('keeps Persian, lower-cases Latin, drops punctuation and end digits', () => {
    expect(headingSlug('کار اول: گواهی ENISA برای قانون استارتاپ')).toBe('کار-اول-گواهی-enisa-برای-قانون-استارتاپ');
    expect(headingSlug('۱. مدارک لازم؟')).toBe('مدارک-لازم');
    expect(headingSlug('مسیر‌های ۲۰۲۶ در اروپا')).toBe('مسیر-های-۲۰۲۶-در-اروپا');
    expect(headingSlug('«؟»')).toBe('');
  });
});
