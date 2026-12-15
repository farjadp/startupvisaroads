import { describe, it, expect } from 'vitest';
import { figureContexts, gateFigures, officialEvidenceCitations } from '../evidence';
import { officialHostsForBrief, officialSourcesForBrief } from '../official-sources';
import type { EvidencePack } from '@/lib/knowledge/retrieve';

const item = (ref: string, url: string | null, trust: string) => ({
  ref, url, trust, chunkId: ref, documentId: ref, sourceId: ref, title: ref, kind: 'html', locator: null,
  publishedAt: null, fetchedAt: '2026-12-01T00:00:00Z', text: '', score: 1, parts: { cosine: 1, keyword: 0, trust: 1, recency: 0 },
});
const pack: EvidencePack = {
  query: '',
  items: [
    item('S1', 'https://www.cicnews.com/x', 'press'),
    item('S2', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html', 'official'),
    item('S3', 'https://notcanada.ca/x', 'official'),
  ],
  pinned: [],
  rendered: '',
  candidates: 3,
};

describe('officialEvidenceCitations', () => {
  it('counts a cited official page on an allowlisted host', () => {
    expect(officialEvidenceCitations(pack, ['S1', 'S2'])).toEqual([pack.items[1].url]);
  });
  it('does not count press, uncited passages, or a host outside the allowlist', () => {
    expect(officialEvidenceCitations(pack, ['S1'])).toEqual([]);
    expect(officialEvidenceCitations(pack, ['S3'])).toEqual([]);
    expect(officialEvidenceCitations(pack, [])).toEqual([]);
  });
});

describe('the figure gate is unchanged', () => {
  it('still refuses a figure the evidence does not carry', () => {
    const body = '<p>فرزندان زیر ۲۲ سال به‌عنوان وابسته حساب می‌شوند.</p>';
    expect(gateFigures(body, 'evidence without that number', true)).toMatchObject({ ok: false, fatal: true, violations: ['22'] });
    expect(gateFigures(body, 'a dependent child is under 22 years of age', true).ok).toBe(true);
  });
});

describe('figureContexts', () => {
  it('quotes the words around a refused figure, Persian digits and grouping included', () => {
    const body = '<p>برای پذیرش، دانشگاه معمولاً ودیعه‌ای حدود ۴٬۰۰۰ دلار می‌خواهد و بعد نامه می‌دهد.</p>';
    const [c] = figureContexts(body, ['4000'], 20);
    expect(c).toMatch(/^4000: «.*4٬000 دلار.*»$/);
  });
  it('skips a figure it cannot find', () => {
    expect(figureContexts('<p>nothing</p>', ['190'])).toEqual([]);
  });
});

describe('official sources for Persian briefs', () => {
  const brief = { workingTitle: 'مهاجرت با خانواده به کانادا: همسر، فرزندان و ترتیب کارها', angle: '', primaryKeyword: 'مهاجرت خانوادگی', secondaryKeywords: [], mustLink: ['/blog/x'] };

  it('finds IRCC from the Persian title', () => {
    expect(officialSourcesForBrief(brief).map((s) => s.id)).toContain('canada-ircc');
  });

  it('reads the English search when the Persian words name no country', () => {
    const b = { ...brief, workingTitle: 'ترتیب کارهای خانواده', searchQueryEn: 'family immigration to Australia' };
    expect(officialSourcesForBrief(b).map((s) => s.id)).toContain('australia-home-affairs');
  });

  it('turns the matched authorities into hosts for retrieval', () => {
    expect(officialHostsForBrief(brief)).toContain('canada.ca');
  });
});
