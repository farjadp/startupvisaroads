import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildAtlas } from '@/lib/silk-road/atlas';
import { guideFromLinks, nextStep, pickRelated, TEXT_STEPS, type JournalArticle } from '@/lib/silk-road/journal';

describe('article v2 helpers (spec 12 §5d, §5i)', () => {
  const atlas = buildAtlas();

  it('takes the first atlas guide among the article’s own internal links (ENISA: /europe/spain)', () => {
    expect(guideFromLinks(JSON.stringify(['/fa/europe/spain', '/fa/which-path']), atlas)?.key).toBe('spain');
    expect(guideFromLinks(JSON.stringify(['/which-path', 'https://visaroads.com/fa/pnp/']), atlas)?.key).toBe('canada');
    expect(guideFromLinks(JSON.stringify(['/fa/canada-startup-visa']), atlas)).toBeNull();
    expect(guideFromLinks('not json', atlas)).toBeNull();
    expect(guideFromLinks(null, atlas)).toBeNull();
  });

  it('picks two related cards, never the article or the in-body box', () => {
    const rows = ['a', 'b', 'c', 'd'].map((slug) => ({ slug }) as JournalArticle);
    expect(pickRelated(rows, ['a', 'c']).map((r) => r.slug)).toEqual(['b', 'd']);
    expect(pickRelated(rows.slice(0, 1), ['a'])).toEqual([]);
  });

  it('text size stops at both ends of eight steps', () => {
    expect(TEXT_STEPS).toBe(8);
    expect(nextStep(0, -1)).toBe(0);
    expect(nextStep(7, 1)).toBe(7);
    expect(nextStep(3, 1)).toBe(4);
  });
});

describe('/fa/blog/[slug] with v2 off renders the live page', () => {
  const src = readFileSync('app/[locale]/(public)/blog/[slug]/page.tsx', 'utf8');
  it('branches after the JSON-LD is built, only for an article in the page locale with that locale’s blog template on', () => {
    const branch = src.indexOf("if (siteV2TemplateFor(locale, 'blog') && articleLocale === (locale === 'fa' ? 'fa' : 'en')) {");
    expect(branch).toBeGreaterThan(src.indexOf('const structuredData = ['));
    expect(branch).toBeGreaterThan(src.indexOf('const safeContent = sanitizeHtml(cleanContent);'));
    expect(src.slice(branch, branch + 400)).toContain('structuredData,');
    expect(src).toContain('<ShareButtons title={article.title}');
  });
});
