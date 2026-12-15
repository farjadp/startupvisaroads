import { describe, it, expect } from 'vitest';
import { buildBlogPageHref, computeReadingTime } from '@/lib/blog';
import { toPersianDigits } from '@/lib/fa/format';
import {
  archiveHref,
  archiveRange,
  archiveStatus,
  categoryItems,
  categoryGuideKeys,
  countriesOfTags,
  countryFacet,
  coverFallback,
  homeSlots,
  isMagazineHome,
  matchesLiveSearch,
  pageWindow,
  parseArchiveState,
  readingMinutes,
  rowHaystack,
  shelfView,
  toJournalArticle,
  totalPagesFor,
} from '@/lib/silk-road/journal';

describe('journal: reading time and article shape', () => {
  it('counts minutes exactly as computeReadingTime does', () => {
    for (const html of ['<p>یک دو سه</p>', `<p>${'واژه '.repeat(401)}</p><script>var x = "a b c d e f";</script>`, '']) {
      expect(`${toPersianDigits(readingMinutes(html))} دقیقه مطالعه`).toBe(computeReadingTime(html, 'fa'));
    }
  });

  it('keeps title, excerpt, category label and dates from the row', () => {
    const a = toJournalArticle({
      id: '1', slug: 's', title: 'عنوان', excerpt: null, content: '<p>x</p>', coverImage: null,
      createdAt: new Date('2026-12-10T10:00:00Z'), category: { slug: 'european-visas', name: 'ویزاهای اروپا' }, tags: [{ name: 'Spain' }],
    });
    expect(a).toMatchObject({ slug: 's', title: 'عنوان', excerpt: '', minutes: 1, iso: '2026-12-10', tags: ['Spain'] });
    expect(a.category?.slug).toBe('european-visas');
    expect(a.date).toMatch(/[۰-۹]/);
  });
});

describe('journal: magazine home slots (spec 09 §5c)', () => {
  it('lead, two briefs, four stories', () => {
    const g = [1, 2, 3, 4, 5, 6];
    expect(homeSlots(0, g)).toEqual({ lead: 0, briefs: [1, 2], stories: [3, 4, 5, 6] });
    expect(homeSlots(0, [1])).toEqual({ lead: 0, briefs: [1], stories: [] });
    expect(homeSlots(null, [])).toEqual({ lead: null, briefs: [], stories: [] });
  });
});

describe('journal: archive URL state (spec 10 §5a)', () => {
  it('reads page, q, category and sort; NaN and ≤0 pages become page 1 and are flagged', () => {
    expect(parseArchiveState({})).toEqual({ page: 1, pageValid: true, q: '', category: '', sort: 'newest' });
    expect(parseArchiveState({ page: '3', q: '  ENISA ', category: 'canada', sort: 'oldest' })).toEqual({ page: 3, pageValid: true, q: 'ENISA', category: 'canada', sort: 'oldest' });
    for (const bad of ['abc', '0', '-2']) expect(parseArchiveState({ page: bad })).toMatchObject({ page: 1, pageValid: false });
    // Production reads the page with parseInt: a leading integer counts.
    expect(parseArchiveState({ page: '2.5' })).toMatchObject({ page: 2, pageValid: true });
    expect(parseArchiveState({ page: '1e3' })).toMatchObject({ page: 1, pageValid: true });
    expect(parseArchiveState({ sort: 'weird' }).sort).toBe('newest');
    expect(parseArchiveState({ q: 'x'.repeat(300) }).q).toHaveLength(100);
    expect(parseArchiveState({ page: ['2', '5'] }).page).toBe(2);
  });

  it('the bare URL (and ?page=1) is the magazine home', () => {
    expect(isMagazineHome(parseArchiveState({}))).toBe(true);
    expect(isMagazineHome(parseArchiveState({ page: '1' }))).toBe(true);
    expect(isMagazineHome(parseArchiveState({ page: '2' }))).toBe(false);
    expect(isMagazineHome(parseArchiveState({ q: 'a' }))).toBe(false);
    expect(isMagazineHome(parseArchiveState({ sort: 'oldest' }))).toBe(false);
  });

  it('uses the live page-count formula (7 on page 1 unfiltered, 6 elsewhere)', () => {
    expect(totalPagesFor(80, false)).toBe(14);
    expect(totalPagesFor(7, false)).toBe(1);
    expect(totalPagesFor(8, false)).toBe(2);
    expect(totalPagesFor(13, true)).toBe(3);
    expect(totalPagesFor(0, true)).toBe(1);
  });

  it('builds the live href strings for page ≥ 2 and drops page 1', () => {
    const s = { q: '', category: '', sort: 'newest' as const };
    for (const p of [2, 3, 14]) expect(archiveHref(s, { page: p })).toBe(buildBlogPageHref(p, {}));
    // A search's default order (relevance, spec 16) keeps the live string.
    expect(archiveHref({ q: 'ENISA', category: 'canada', sort: 'relevant' }, { page: 2 })).toBe(buildBlogPageHref(2, { category: 'canada', q: 'ENISA' }));
    expect(archiveHref(s, { page: 1 })).toBe('/blog');
    expect(archiveHref({ ...s, sort: 'oldest' }, { page: 2 })).toBe('/blog?page=2&sort=oldest');
    expect(archiveHref({ q: 'ویزا', category: '', sort: 'relevant' })).toBe('/blog?q=%D9%88%DB%8C%D8%B2%D8%A7');
  });

  it('windows page numbers around the current one', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(1, 14)).toEqual([1, 2, 3, 'gap', 14]);
    expect(pageWindow(7, 14)).toEqual([1, 'gap', 5, 6, 7, 8, 9, 'gap', 14]);
    expect(pageWindow(14, 14)).toEqual([1, 'gap', 12, 13, 14]);
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('says where a page sits in the whole magazine', () => {
    expect(archiveRange(2, 80, false)).toEqual({ from: 8, to: 13 });
    expect(archiveRange(14, 80, false)).toEqual({ from: 80, to: 80 });
    expect(archiveRange(1, 80, false)).toEqual({ from: 1, to: 7 });
    expect(archiveRange(2, 13, true)).toEqual({ from: 7, to: 12 });
    expect(archiveStatus(parseArchiveState({ page: '2' }), 80, null)).toBe('مقاله‌های ۸ تا ۱۳ از ۸۰');
    expect(archiveStatus(parseArchiveState({ q: 'ENISA' }), 3, null)).toBe('۳ مقاله برای «ENISA»');
    expect(archiveStatus(parseArchiveState({ category: 'canada', sort: 'oldest' }), 37, 'کانادا')).toBe('۳۷ مقاله در کانادا، از قدیمی‌ترین');
  });

  it('matches search like getBlogIndexData (title + excerpt, case-insensitive)', () => {
    expect(matchesLiveSearch({ title: 'Guide to ENISA', excerpt: null }, 'enisa')).toBe(true);
    expect(matchesLiveSearch({ title: 'x', excerpt: 'ویزای اسپانیا' }, 'اسپانیا')).toBe(true);
    expect(matchesLiveSearch({ title: 'x', excerpt: 'y' }, 'z')).toBe(false);
  });
});

describe('journal: categories, covers and the country shelf', () => {
  it('orders categories by count, ties by Persian label', () => {
    const items = categoryItems(
      [
        { slug: 'study-abroad', name: 'study' },
        { slug: 'canada', name: 'canada' },
        { slug: 'european-visas', name: 'eu' },
      ],
      { canada: 37, 'study-abroad': 10, 'european-visas': 10 },
    );
    expect(items.map((i) => i.slug)[0]).toBe('canada');
    expect(items.map((i) => i.count)).toEqual([37, 10, 10]);
  });

  it('falls back to the licensed country photo, Canada to the provincial one, else the catalogue card', () => {
    expect(coverFallback('finland')).toBe('finland');
    expect(coverFallback('turkiye')).toBe('turkey');
    expect(coverFallback('canada')).toBe('pnp');
    expect(coverFallback('european-visas')).toBeNull();
    // The USA has a credited photo since 14 Dec 2026 (the Capitol, public domain).
    expect(coverFallback('usa')).toBe('usa');
    expect(coverFallback(null)).toBeNull();
  });

  it('reads countries from tags only, whole words', () => {
    expect(countriesOfTags(['Spain startup visa', 'ENISA'])).toEqual(['spain']);
    expect(countriesOfTags(['ویزای استارتاپ دانمارک', 'Finland'])).toEqual(['denmark', 'finland']);
    expect(countriesOfTags(['Spanish founders', 'Finlandia'])).toEqual(['spain']);
  });

  it('shows the shelf only with ≥ 2 countries and ≥ 60 % resolved, never on a country category', () => {
    const rows = [
      { slug: 'a', tags: ['Spain'] },
      { slug: 'b', tags: ['Denmark'] },
      { slug: 'c', tags: ['Spain'] },
      { slug: 'd', tags: [] },
    ];
    const f = countryFacet(rows, 'european-visas');
    expect(f?.countries.map((c) => [c.key, c.count])).toEqual([['spain', 2], ['denmark', 1]]);
    expect(countryFacet(rows, 'finland')).toBeNull();
    expect(countryFacet([...rows, { slug: 'e', tags: [] }, { slug: 'f', tags: [] }], 'european-visas')).toBeNull();
    expect(countryFacet([{ slug: 'a', tags: ['Spain'] }], 'european-visas')).toBeNull();
  });

  it('picks sidebar guides: the country itself, or Europe with the shelf countries first', () => {
    expect(categoryGuideKeys('finland', null)).toEqual(['finland']);
    expect(categoryGuideKeys('canada', null)).toEqual(['canada']);
    expect(categoryGuideKeys('study-abroad', null)).toEqual([]);
    const eu = categoryGuideKeys('european-visas', { countries: [{ key: 'spain', name: 'اسپانیا', flag: 'es', count: 3 }], bySlug: {} });
    expect(eu[0]).toBe('spain');
    expect(eu).toHaveLength(5);
  });
});

describe('journal: the category shelf filter (spec 11 §5b–5d)', () => {
  const rows = [
    { slug: 'a', order: 0, minutes: 7, countries: ['spain'], haystack: rowHaystack({ title: 'دو گزارش ENISA', excerpt: 'گواهی' }, ['اسپانیا']) },
    { slug: 'b', order: 1, minutes: 5, countries: ['spain'], haystack: rowHaystack({ title: 'قانون استارتاپ', excerpt: 'اقامت كارآفريني' }, ['اسپانیا']) },
    { slug: 'c', order: 2, minutes: 5, countries: ['italy'], haystack: rowHaystack({ title: 'سقف بنیان‌گذار', excerpt: 'تمکن' }, ['ایتالیا']) },
    { slug: 'd', order: 3, minutes: 11, countries: [], haystack: rowHaystack({ title: 'تمکن مالی', excerpt: '' }) },
  ];
  const all = { country: '', q: '', sort: 'newest' as const };

  it('keeps the server order by default and filters by country', () => {
    expect(shelfView(rows, all)).toEqual(['a', 'b', 'c', 'd']);
    expect(shelfView(rows, { ...all, country: 'spain' })).toEqual(['a', 'b']);
  });

  it('searches the normalised title, excerpt and country names, every word', () => {
    expect(shelfView(rows, { ...all, q: 'enisa' })).toEqual(['a']);
    expect(shelfView(rows, { ...all, q: 'کارآفرینی' })).toEqual(['b']); // Arabic ي/ك in the row
    expect(shelfView(rows, { ...all, q: 'ایتالیا تمکن' })).toEqual(['c']);
    expect(shelfView(rows, { ...all, q: 'zzz' })).toEqual([]);
  });

  it('sorts oldest first, or shortest with ties newest first', () => {
    expect(shelfView(rows, { ...all, sort: 'oldest' })).toEqual(['d', 'c', 'b', 'a']);
    expect(shelfView(rows, { ...all, sort: 'shortest' })).toEqual(['b', 'c', 'a', 'd']);
  });
});

describe('readFraction / readPercentLabel (TOC rail «٪», QA 14 Dec)', () => {
  it('runs 0 → 1 between the body top at 25 % of the viewport and 55 % before its end', async () => {
    const { readFraction, readPercentLabel } = await import('@/lib/silk-road/journal');
    expect(readFraction(500, 3000, 1000)).toBe(0);
    expect(readFraction(250, 3000, 1000)).toBe(0);
    expect(readFraction(-2200, 3000, 1000)).toBe(1);
    expect(readFraction(-1000, 3000, 1000)).toBeCloseTo(1250 / 2450);
    expect(readFraction(0, 100, 1000)).toBe(1);
    expect(readPercentLabel(0.426)).toBe('۴۳٪');
    expect(readPercentLabel(1.2)).toBe('۱۰۰٪');
  });
});
