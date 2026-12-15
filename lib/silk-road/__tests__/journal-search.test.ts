import { describe, it, expect } from 'vitest';
import {
  archiveHref,
  highlightRuns,
  isSearchState,
  matchesSearch,
  orderResults,
  parseArchiveState,
  quickTopics,
  relevanceScore,
  searchStatus,
  searchTokens,
} from '@/lib/silk-road/journal';

describe('16: search URL state (spec 16 §5a)', () => {
  it('a search defaults to relevance, accepts newest and oldest', () => {
    expect(parseArchiveState({ q: 'فنلاند' }).sort).toBe('relevant');
    expect(parseArchiveState({ q: 'فنلاند', sort: 'newest' }).sort).toBe('newest');
    expect(parseArchiveState({ q: 'فنلاند', sort: 'oldest' }).sort).toBe('oldest');
    expect(parseArchiveState({ q: 'فنلاند', sort: 'weird' }).sort).toBe('relevant');
    // Without a search nothing changes: newest is the default, sort=newest is ignored.
    expect(parseArchiveState({ sort: 'newest' }).sort).toBe('newest');
    expect(parseArchiveState({}).sort).toBe('newest');
    expect(isSearchState(parseArchiveState({ q: '  ' }))).toBe(false);
    expect(isSearchState(parseArchiveState({ q: 'x' }))).toBe(true);
  });

  it('writes sort=newest only on a search; relevance never reaches the URL', () => {
    expect(archiveHref({ q: 'ENISA', category: '', sort: 'relevant' })).toBe('/blog?q=ENISA');
    expect(archiveHref({ q: 'ENISA', category: '', sort: 'newest' }, { page: 2 })).toBe('/blog?q=ENISA&page=2&sort=newest');
    expect(archiveHref({ q: '', category: '', sort: 'newest' }, { page: 2 })).toBe('/blog?page=2');
    // Clearing the search from 16 goes back to 10 with the category kept, sort dropped.
    expect(archiveHref({ q: 'ENISA', category: 'spain', sort: 'newest' }, { q: '', page: 1 })).toBe('/blog?category=spain');
  });
});

describe('16: normalised word matching (open question 1)', () => {
  it('keeps unique normalised words, at most eight', () => {
    expect(searchTokens('  ویزاي  استارت‌اپ ویزای ')).toEqual(['ویزای', 'استارتاپ']);
    expect(searchTokens('a b c d e f g h i j')).toHaveLength(8);
  });

  it('matches every word in any order, across ي/ك, ZWNJ, case and digits', () => {
    const a = { title: 'ویزای استارتاپ فنلاند', excerpt: 'گام‌به‌گام تا ۲۰۲۶' };
    expect(matchesSearch(a, 'استارتاپ ویزای فنلاند')).toBe(true);
    expect(matchesSearch(a, 'ويزاي فنلاند')).toBe(true);
    expect(matchesSearch(a, 'گامبهگام 2026')).toBe(true);
    expect(matchesSearch(a, 'فنلاند دانمارک')).toBe(false);
    expect(matchesSearch({ title: 'Guide to ENISA', excerpt: null }, 'enisa')).toBe(true);
    expect(matchesSearch(a, '')).toBe(true);
  });

  it('scores title hits first and breaks ties newest first', () => {
    const t = searchTokens('ENISA اسپانیا');
    expect(relevanceScore({ title: 'ENISA در اسپانیا' }, t)).toBe(3);
    expect(relevanceScore({ title: 'گواهی ENISA' }, t)).toBe(2);
    expect(relevanceScore({ title: 'ویزای کارآفرینی' }, t)).toBe(1);
    const rows = [
      { title: 'ویزای کارآفرینی', createdAt: '2026-12-01' },
      { title: 'گواهی ENISA', createdAt: '2026-10-01' },
      { title: 'ENISA در اسپانیا', createdAt: '2026-09-01' },
      { title: 'ENISA و اسپانیا', createdAt: '2026-11-01' },
    ];
    expect(orderResults(rows, 'relevant', 'ENISA اسپانیا').map((r) => r.createdAt)).toEqual(['2026-11-01', '2026-09-01', '2026-10-01', '2026-12-01']);
    expect(orderResults(rows, 'newest', 'x').map((r) => r.createdAt)[0]).toBe('2026-12-01');
    expect(orderResults(rows, 'oldest', 'x').map((r) => r.createdAt)[0]).toBe('2026-09-01');
  });
});

describe('16: the ink-marked query (creative 1)', () => {
  const joined = (r: { text: string }[]) => r.map((x) => x.text).join('');

  it('marks every word and keeps the text unchanged', () => {
    const text = 'ویزای استارتاپ فنلاند و ENISA';
    const runs = highlightRuns(text, 'فنلاند enisa');
    expect(joined(runs)).toBe(text);
    expect(runs.filter((r) => r.hit).map((r) => r.text)).toEqual(['فنلاند', 'ENISA']);
  });

  it('marks the original span across a ZWNJ and Arabic letters', () => {
    const text = 'گام‌به‌گام با كارآفرينی';
    const runs = highlightRuns(text, 'گامبهگام کارآفرینی');
    expect(joined(runs)).toBe(text);
    expect(runs.filter((r) => r.hit).map((r) => r.text)).toEqual(['گام‌به‌گام', 'كارآفرينی']);
  });

  it('skips one-letter words, merges overlaps and stops at six marks', () => {
    expect(highlightRuns('ویزا و کار', 'و').every((r) => !r.hit)).toBe(true);
    expect(highlightRuns('استارتاپ', 'استار استارتاپ').filter((r) => r.hit)).toEqual([{ text: 'استارتاپ', hit: true }]);
    expect(highlightRuns('ab '.repeat(10), 'ab').filter((r) => r.hit)).toHaveLength(6);
    expect(highlightRuns('', 'x')).toEqual([]);
  });
});

describe('16: status line and quick topics', () => {
  it('counts what was found, Persian digits, query on its own', () => {
    expect(searchStatus({ q: 'ENISA', page: 1 }, 3, 0, null)).toEqual(['۳ مقاله برای «', 'ENISA', '»']);
    expect(searchStatus({ q: 'کانادا', page: 2 }, 14, 5, 'کانادا', 3).join('')).toBe('۱۴ مقاله برای «کانادا» در کانادا، ۵ راهنما · صفحه‌ی ۲ از ۳');
  });

  it('computes up to four countries from tags, never one the query names, none under two', () => {
    const rows = [['Finland', 'startup'], ['فنلاند'], ['Spain'], ['Spain', 'Denmark'], ['اسپانیا'], ['Estonia'], ['Italy'], ['hello']];
    const t = quickTopics(rows, '');
    expect(t.map((x) => x.key)).toEqual(['spain', 'finland', 'estonia', 'italy']);
    expect(t[0].count).toBe(3);
    expect(quickTopics(rows, 'اسپانیا').map((x) => x.key)).not.toContain('spain');
    expect(quickTopics([['Spain']], '')).toEqual([]);
  });
});
