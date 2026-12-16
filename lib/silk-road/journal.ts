// ============================================================================
// lib/silk-road/journal.ts
// The magazine family of website v2 (templates 09 magazine home, 10 archive,
// 11 category archive, 12 article): pure helpers, no React, no database.
// Every value they return is derived from an article row that exists (title,
// excerpt, cover, category, createdAt, content) or from the URL; nothing here
// writes copy or a figure. Tested in lib/silk-road/__tests__/journal.test.ts.
// ============================================================================
import { toPersianDigits, faDate, isoDate } from '@/lib/fa/format';
import { faCategoryLabel } from '@/lib/fa/categories';
import { normaliseFa } from '@/lib/silk-road/destinations';
import { atlasDestinations } from '@/content/fa/silk-road';
import { FLAG_NAME, type FlagCode } from '@/lib/fa/flags';
import type { AtlasEntry } from '@/lib/silk-road/atlas';

/** Live page size (blog/page.tsx `pageSize`): six cards; page 1 adds the featured article. */
export const JOURNAL_PAGE_SIZE = 6;
/** Longest search the archive accepts (spec 10 §5a); longer input is cut. */
export const JOURNAL_QUERY_MAX = 100;

/** The row shape every magazine query returns (lib/blog.ts ArticleRecord, the fields we read). */
export type JournalRecord = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  createdAt: Date | string;
  category: { slug: string; name: string } | null;
  tags?: { name: string }[];
};

export type JournalArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  category: { slug: string; label: string } | null;
  /** Reading minutes, computeReadingTime's formula (words / 200, rounded up, at least 1). */
  minutes: number;
  /** Persian date (faDate) and its ISO day for <time dateTime>. */
  date: string;
  iso: string;
  /** Tag names, for the category page's country shelf (spec 11 §5b). */
  tags: string[];
};

/**
 * computeReadingTime (lib/blog.ts) without the words around it: the same
 * script strip, tag strip and 200 words a minute, so a card and the article
 * byline always show the same number.
 */
export function readingMinutes(content: string): number {
  const text = content.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ');
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.ceil(wordCount / 200) || 1;
}

/** «۵ دقیقه» (cards) — the number is computed, the unit is UI. English: the live "5 min read" (computeReadingTime). */
export const minutesLabel = (m: number, locale: string = 'fa') => (locale === 'en' ? `${m} min read` : `${toPersianDigits(m)} دقیقه`);

/** An English card or byline date ("Dec 15, 2026"; `long`: "December 15, 2026", the live article byline). */
export function enDate(d: Date | string, month: 'short' | 'long' = 'short'): string {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month, day: 'numeric', timeZone: 'UTC' });
}

/**
 * A row as the magazine shows it. Persian (default): Persian date and the
 * Persian category label. English: the category's own name (the live English
 * pages print it) and an English date.
 */
export function toJournalArticle(r: JournalRecord, locale: string = 'fa'): JournalArticle {
  const en = locale === 'en';
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? '',
    coverImage: r.coverImage,
    category: r.category ? { slug: r.category.slug, label: en ? r.category.name : faCategoryLabel(r.category.slug, r.category.name) } : null,
    minutes: readingMinutes(r.content),
    date: en ? enDate(r.createdAt) : faDate(r.createdAt),
    iso: isoDate(r.createdAt),
    tags: (r.tags ?? []).map((t) => t.name),
  };
}

// ---------------------------------------------------------------------------
// 09: the magazine home's slots (spec 09 §5c "slot rule for fewer articles")
// ---------------------------------------------------------------------------

export function homeSlots<T>(featured: T | null, grid: T[]): { lead: T | null; briefs: T[]; stories: T[] } {
  return { lead: featured, briefs: grid.slice(0, 2), stories: grid.slice(2, 6) };
}

// ---------------------------------------------------------------------------
// 10: archive URL state (spec 10 §5a). The query string is the only state.
// ---------------------------------------------------------------------------

/**
 * `relevant` is the default of a search (spec 16 §5e, open question 2) and
 * never appears in a URL; `newest` is the archive's default and appears in a
 * URL only on a search (`sort=newest`), so every URL 10 emits keeps its string.
 */
export type JournalSort = 'newest' | 'oldest' | 'relevant';

export type ArchiveState = {
  page: number;
  /** False when `page` was present but not a positive integer (the live NaN bug). */
  pageValid: boolean;
  q: string;
  category: string;
  sort: JournalSort;
};

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export function parseArchiveState(sp: Params): ArchiveState {
  const rawPage = one(sp.page).trim();
  // As production's parseInt: a leading integer counts (?page=2.5 → 2, 3abc → 3).
  const parsed = Number.parseInt(rawPage, 10);
  const pageValid = rawPage === '' || (Number.isFinite(parsed) && parsed >= 1);
  const page = rawPage !== '' && pageValid ? parsed : 1;
  const q = one(sp.q).trim().slice(0, JOURNAL_QUERY_MAX).trim();
  const category = one(sp.category).trim();
  const rawSort = one(sp.sort);
  // A search reads absent as relevance and accepts sort=newest; without a search newest is the default.
  const sort: JournalSort = rawSort === 'oldest' ? 'oldest' : q && rawSort !== 'newest' ? 'relevant' : 'newest';
  return { page, pageValid, q, category, sort };
}

/** Search, a category filter or the oldest-first sort: no featured article, plain six per page. */
export const isFilteredState = (s: Pick<ArchiveState, 'q' | 'category' | 'sort'>) => Boolean(s.q || s.category || s.sort === 'oldest');

/** The unfiltered magazine home (template 09): page 1, nothing else in the URL. */
export const isMagazineHome = (s: ArchiveState) => !isFilteredState(s) && s.page === 1;

/** The live formula (blog/page.tsx): page 1 holds seven, the rest six; filtered lists six from the start. */
export function totalPagesFor(total: number, filtered: boolean, size = JOURNAL_PAGE_SIZE): number {
  if (total <= 0) return 1;
  return filtered ? Math.ceil(total / size) : 1 + Math.ceil(Math.max(0, total - (size + 1)) / size);
}

/**
 * The archive link for a state (locale-less; next-intl's Link adds /fa).
 * Param order is buildBlogPageHref's (category, q, page) with sort last and
 * only when it is `oldest`, so every URL the live site emits keeps its exact
 * string. Page 1 drops `page`; the unfiltered page 1 is the magazine itself.
 */
export function archiveHref(state: Pick<ArchiveState, 'q' | 'category' | 'sort'> & { page?: number }, patch: Partial<Pick<ArchiveState, 'q' | 'category' | 'sort' | 'page'>> = {}): string {
  const s = { ...state, ...patch };
  const params = new URLSearchParams();
  if (s.category) params.set('category', s.category);
  if (s.q) params.set('q', s.q);
  if (s.page && s.page > 1) params.set('page', String(s.page));
  if (s.sort === 'oldest') params.set('sort', 'oldest');
  else if (s.sort === 'newest' && s.q) params.set('sort', 'newest');
  const qs = params.toString();
  return qs ? `/blog?${qs}` : '/blog';
}

/**
 * Page numbers to show around the current one: first, current ± radius, last,
 * with 'gap' where numbers are skipped (spec 10 §5f).
 */
export function pageWindow(page: number, total: number, radius = 2): (number | 'gap')[] {
  if (total <= 1) return [1];
  const keep = new Set<number>([1, total]);
  for (let p = page - radius; p <= page + radius; p++) if (p >= 1 && p <= total) keep.add(p);
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | 'gap')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap');
    out.push(p);
  });
  return out;
}

/** Position of an unfiltered archive page in the whole magazine: page 2 = ۸ تا ۱۳ (spec 10 §5e). */
export function archiveRange(page: number, total: number, filtered: boolean, size = JOURNAL_PAGE_SIZE): { from: number; to: number } {
  const from = filtered ? (page - 1) * size + 1 : page === 1 ? 1 : size * page - (size - 2);
  const last = filtered || page > 1 ? from + size - 1 : size + 1;
  return { from, to: Math.min(last, total) };
}

/** The status line above the archive list (spec 10 §5e). */
export function archiveStatus(state: ArchiveState, total: number, categoryLabel: string | null): string {
  const n = toPersianDigits(total);
  const oldest = state.sort === 'oldest' ? '، از قدیمی‌ترین' : '';
  if (state.q) return `${n} مقاله برای «${state.q}»${categoryLabel ? ` در ${categoryLabel}` : ''}${oldest}`;
  if (state.category) return `${n} مقاله در ${categoryLabel ?? state.category}${oldest}`;
  const { from, to } = archiveRange(state.page, total, isFilteredState(state));
  return `مقاله‌های ${toPersianDigits(from)} تا ${toPersianDigits(to)} از ${n}${oldest}`;
}

// ---------------------------------------------------------------------------
// Categories: chips (09), rail (10), other shelves (11)
// ---------------------------------------------------------------------------

export type CategoryItem = { slug: string; label: string; count: number };

/** Count descending, ties by Persian label (spec 09 §5a; live order is the database's). */
export function categoryItems(categories: { slug: string; name: string }[], counts: Record<string, number>): CategoryItem[] {
  return categories
    .map((c) => ({ slug: c.slug, label: faCategoryLabel(c.slug, c.name), count: counts[c.slug] ?? 0 }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'fa'));
}

/** Does an article match a search the way getBlogIndexData does (title + excerpt, case-insensitive)? */
export function matchesLiveSearch(a: { title: string; excerpt: string | null }, q: string): boolean {
  const needle = q.trim().toLocaleLowerCase();
  if (!needle) return true;
  return `${a.title} ${a.excerpt ?? ''}`.toLocaleLowerCase().includes(needle);
}

// ---------------------------------------------------------------------------
// Covers (spec 09 §5f): the article's cover, else a licensed country photo
// for a country category, else the code-drawn catalogue card.
// ---------------------------------------------------------------------------

const COUNTRY_PHOTO: Record<string, string> = Object.fromEntries(
  atlasDestinations.filter((d) => d.image).map((d) => [d.key, d.image as string]),
);
COUNTRY_PHOTO.turkiye = 'turkey';
// Canada: the provincial photo, never a Start-up Visa image (the programme is paused).
COUNTRY_PHOTO.canada = 'pnp';

/** The atlas photo key (public/fa/img/<key>.webp) for a country category, or null. */
export function coverFallback(categorySlug: string | null | undefined): string | null {
  if (!categorySlug) return null;
  return COUNTRY_PHOTO[categorySlug] ?? null;
}

/** The masthead photo of a country category (spec 11 §6): atlas photo + its alt, or null for regional/topic shelves. */
export function categoryPhoto(slug: string): { key: string; alt: string } | null {
  const key = coverFallback(slug);
  if (!key) return null;
  const d = atlasDestinations.find((x) => x.image === key);
  return d?.imageAlt ? { key, alt: d.imageAlt } : null;
}

// ---------------------------------------------------------------------------
// 11: the country shelf, from tags only (spec 11 §5b)
// ---------------------------------------------------------------------------

/** Countries the shelf can name: the atlas destinations' Persian names and FLAG_NAME, plus their English names. */
const COUNTRY_LEXICON: { key: string; name: string; flag: FlagCode | null; words: string[] }[] = [
  { key: 'denmark', flag: 'dk', en: ['denmark', 'danish'] },
  { key: 'netherlands', flag: 'nl', en: ['netherlands', 'dutch', 'holland'] },
  { key: 'finland', flag: 'fi', en: ['finland', 'finnish'] },
  { key: 'estonia', flag: 'ee', en: ['estonia', 'estonian'] },
  { key: 'italy', flag: 'it', en: ['italy', 'italian', 'italia'] },
  { key: 'spain', flag: 'es', en: ['spain', 'spanish', 'españa', 'espana'] },
  { key: 'belgium', flag: 'be', en: ['belgium', 'belgian'] },
  { key: 'bulgaria', flag: 'bg', en: ['bulgaria', 'bulgarian'] },
].map((c) => {
  const d = atlasDestinations.find((x) => x.key === c.key);
  const name = d?.name ?? FLAG_NAME[c.flag as FlagCode];
  return { key: c.key, name, flag: c.flag as FlagCode, words: [normaliseFa(name), ...c.en] };
});

export type CountryFacet = {
  countries: { key: string; name: string; flag: FlagCode | null; count: number }[];
  /** slug → country keys, for rows the facet resolved. */
  bySlug: Record<string, string[]>;
};

/** Which shelf countries an article's tags name (whole-word match on the normalised tag). */
export function countriesOfTags(tags: string[]): string[] {
  const found = new Set<string>();
  for (const tag of tags) {
    const t = ` ${normaliseFa(tag).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
    for (const c of COUNTRY_LEXICON) if (c.words.some((w) => t.includes(` ${w} `))) found.add(c.key);
  }
  return COUNTRY_LEXICON.map((c) => c.key).filter((k) => found.has(k));
}

/**
 * The country shelf for a category, or null when the tags do not support one:
 * shown only with ≥ 2 countries and ≥ 60 % of the articles resolved, and
 * never on a country category (every article is the same country).
 */
export function countryFacet(articles: { slug: string; tags: string[] }[], categorySlug: string): CountryFacet | null {
  if (coverFallback(categorySlug) || COUNTRY_LEXICON.some((c) => c.key === categorySlug)) return null;
  if (articles.length === 0) return null;
  const bySlug: Record<string, string[]> = {};
  const counts = new Map<string, number>();
  for (const a of articles) {
    const keys = countriesOfTags(a.tags);
    if (!keys.length) continue;
    bySlug[a.slug] = keys;
    for (const k of keys) counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const resolved = Object.keys(bySlug).length;
  if (counts.size < 2 || resolved / articles.length < 0.6) return null;
  const countries = COUNTRY_LEXICON.filter((c) => counts.has(c.key))
    .map((c) => ({ key: c.key, name: c.name, flag: c.flag, count: counts.get(c.key) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fa'));
  return { countries, bySlug };
}

/** Sidebar guides of a category (spec 11 §5f): its own guide, or the European ones (facet countries first), max 5. */
export function categoryGuideKeys(slug: string, facet: CountryFacet | null): string[] {
  const country = atlasDestinations.find((d) => d.key === slug || (slug === 'turkiye' && d.key === 'turkey'));
  if (country) return [country.key];
  if (slug !== 'european-visas') return [];
  const europe = atlasDestinations.filter((d) => d.href.startsWith('/europe/')).map((d) => d.key);
  const first = (facet?.countries ?? []).map((c) => c.key).filter((k) => europe.includes(k));
  return [...first, ...europe.filter((k) => !first.includes(k))].slice(0, 5);
}

/** The text the category page filters over (spec 11 §5c): normalised title + excerpt + country names. */
export function rowHaystack(a: { title: string; excerpt: string }, countryNames: string[] = []): string {
  return normaliseFa([a.title, a.excerpt, ...countryNames].join(' '));
}

// --- 11: the category shelf's client filter (spec 11 §5b–5d) -----------------

export type ShelfSort = 'newest' | 'oldest' | 'shortest';
export const SHELF_SORTS: ShelfSort[] = ['newest', 'oldest', 'shortest'];

/** One row of the category list as the client sees it; `order` is its place newest-first. */
export type ShelfRow = { slug: string; minutes: number; countries: string[]; haystack: string; order: number };

/**
 * The visible rows, in order, for a country / search / sort (spec 11 §5b–5d).
 * Country: rows whose tags resolved to it. Search: every normalised word of
 * the query in the row's haystack. Sort: newest (server order), oldest, or
 * shortest reading time with ties newest first.
 */
export function shelfView(rows: ShelfRow[], s: { country: string; q: string; sort: ShelfSort }): string[] {
  const words = normaliseFa(s.q).split(' ').filter(Boolean);
  const kept = rows.filter((r) => (!s.country || r.countries.includes(s.country)) && words.every((w) => r.haystack.includes(w)));
  const sorted = [...kept].sort((a, b) =>
    s.sort === 'oldest' ? b.order - a.order : s.sort === 'shortest' ? a.minutes - b.minutes || a.order - b.order : a.order - b.order,
  );
  return sorted.map((r) => r.slug);
}

// --- 12: the article page (spec 12 §5d, §5i) -----------------------------------

/** The first atlas guide among the article's own internal links (spec 12 §5i). */
export function guideFromLinks(internalLinks: string | null | undefined, atlas: AtlasEntry[]): AtlasEntry | null {
  let links: unknown = [];
  try {
    links = JSON.parse(internalLinks || '[]');
  } catch {
    return null;
  }
  if (!Array.isArray(links)) return null;
  for (const raw of links) {
    if (typeof raw !== 'string') continue;
    const path = raw.replace(/^https?:\/\/[^/]+/, '').replace(/^\/fa(?=\/|$)/, '').replace(/[?#].*$/, '').replace(/\/$/, '');
    const hit = atlas.find((e) => e.href === path);
    if (hit) return hit;
  }
  return null;
}

/** Two more articles from the same shelf, newest first, never this one or the in-body related box's. */
export function pickRelated(rows: JournalArticle[], exclude: string[], take = 2): JournalArticle[] {
  return rows.filter((r) => !exclude.includes(r.slug)).slice(0, take);
}

/** Text size: eight rem steps; the controls stop at both ends (aria-disabled there). */
export const TEXT_STEPS = 8;
export function nextStep(step: number, delta: 1 | -1): number {
  return Math.min(TEXT_STEPS - 1, Math.max(0, step + delta));
}

/**
 * Share of the article body read (spec 12 §5b, Stitch's formula): how far the
 * viewport's 25 % line has travelled through the body, ending 55 % of a
 * viewport before its bottom. 0…1.
 */
export function readFraction(top: number, height: number, vh: number): number {
  const total = Math.max(1, height - 0.55 * vh);
  const passed = Math.min(total, Math.max(0, -top + 0.25 * vh));
  return passed / total;
}

/** The TOC rail's «٪» label: whole percent in Persian digits. */
export const readPercentLabel = (f: number, locale: string = 'fa') => {
  const pct = Math.round(Math.min(1, Math.max(0, f)) * 100);
  return locale === 'en' ? `${pct}%` : `${toPersianDigits(pct)}٪`;
};

// --- 16: search results (spec 16 §5) -----------------------------------------

/** A search state (template 16): any `q`, with or without category, sort or page. */
export const isSearchState = (s: Pick<ArchiveState, 'q'>) => Boolean(s.q);

/** Longest list of words a search keeps (spec 16 §4). */
export const SEARCH_TOKENS_MAX = 8;

/** The normalised words of a query, each once, at most eight. */
export function searchTokens(q: string): string[] {
  return [...new Set(normaliseFa(q).split(' ').filter(Boolean))].slice(0, SEARCH_TOKENS_MAX);
}

/**
 * Does an article match a search (spec 16 open question 1)? Every normalised
 * word of the query somewhere in the normalised title + excerpt, so word order,
 * ي/ك, ZWNJ, hyphens and Persian/Latin digits no longer break a match.
 */
export function matchesSearch(a: { title: string; excerpt: string | null }, q: string): boolean {
  const tokens = searchTokens(q);
  if (!tokens.length) return true;
  const hay = normaliseFa(`${a.title} ${a.excerpt ?? ''}`);
  return tokens.every((t) => hay.includes(t));
}

/** «مرتبط‌ترین» (spec 16 §5e): 3 every word in the title, 2 some, 1 only in the excerpt. */
export function relevanceScore(a: { title: string }, tokens: string[]): number {
  const title = normaliseFa(a.title);
  const inTitle = tokens.filter((t) => title.includes(t)).length;
  if (tokens.length && inTitle === tokens.length) return 3;
  return inTitle > 0 ? 2 : 1;
}

/** Rows in the order a sort asks for; relevance ties fall back to newest first. */
export function orderResults<T extends { title: string; createdAt: Date | string }>(rows: T[], sort: JournalSort, q: string): T[] {
  const time = (r: T) => new Date(r.createdAt).getTime();
  if (sort === 'oldest') return [...rows].sort((a, b) => time(a) - time(b));
  if (sort === 'newest') return [...rows].sort((a, b) => time(b) - time(a));
  const tokens = searchTokens(q);
  return rows
    .map((r) => ({ r, s: relevanceScore(r, tokens) }))
    .sort((a, b) => b.s - a.s || time(b.r) - time(a.r))
    .map((x) => x.r);
}

export type HighlightRun = { text: string; hit: boolean };

/** Most marks one title or excerpt carries (spec 16 creative 1). */
export const HIGHLIGHT_MAX = 6;

/**
 * The text cut into runs, the query's words marked (spec 16 creative 1).
 * Matching runs on the normalised text with an index map back to the
 * original, so a ZWNJ, an Arabic ي/ك or a Persian digit inside a word still
 * marks the right span. One-letter words are not marked. The runs joined are
 * the original text, unchanged.
 */
export function highlightRuns(text: string, q: string, max = HIGHLIGHT_MAX): HighlightRun[] {
  const tokens = searchTokens(q).filter((t) => t.length >= 2);
  if (!text || !tokens.length) return text ? [{ text, hit: false }] : [];
  // Normalise one code point at a time, remembering where each output character came from.
  let norm = '';
  const from: number[] = [];
  const to: number[] = [];
  let i = 0;
  for (const ch of text) {
    const out = /\s/.test(ch) ? ' ' : normaliseFa(ch);
    for (const c of out) {
      norm += c;
      from.push(i);
      to.push(i + ch.length);
    }
    i += ch.length;
  }
  const ranges: [number, number][] = [];
  for (const t of tokens) {
    for (let at = norm.indexOf(t); at >= 0; at = norm.indexOf(t, at + t.length)) ranges.push([from[at], to[at + t.length - 1]]);
  }
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  const runs: HighlightRun[] = [];
  let pos = 0;
  for (const [a, b] of merged.slice(0, max)) {
    if (a > pos) runs.push({ text: text.slice(pos, a), hit: false });
    runs.push({ text: text.slice(a, b), hit: true });
    pos = b;
  }
  if (pos < text.length) runs.push({ text: text.slice(pos), hit: false });
  return runs;
}

/**
 * The status line of a search (spec 16 §5e), as three parts so the query can
 * sit in its own <bdi>: «‹n› مقاله برای «» + q + «»[ در ‹category›][، ‹g› راهنما][ · صفحه‌ی N از T]».
 */
export function searchStatus(
  state: Pick<ArchiveState, 'q' | 'page'>,
  total: number,
  guides: number,
  categoryLabel: string | null,
  totalPages = 1,
): [string, string, string] {
  const tail = [
    '»',
    categoryLabel ? ` در ${categoryLabel}` : '',
    guides > 0 ? `، ${toPersianDigits(guides)} راهنما` : '',
    state.page > 1 ? ` · صفحه‌ی ${toPersianDigits(state.page)} از ${toPersianDigits(totalPages)}` : '',
  ].join('');
  return [`${toPersianDigits(total)} مقاله برای «`, state.q, tail];
}

export type QuickTopic = { key: string; name: string; count: number };

/**
 * «موضوعات سریع» (spec 16 §5f): computed, never chosen. Live articles per
 * country from their tags (countriesOfTags), the top four by count among
 * countries the query does not already name; none when fewer than two resolve.
 */
export function quickTopics(tagRows: string[][], q: string, take = 4): QuickTopic[] {
  const tokens = searchTokens(q);
  const counts = new Map<string, number>();
  for (const tags of tagRows) for (const k of countriesOfTags(tags)) counts.set(k, (counts.get(k) ?? 0) + 1);
  const topics = COUNTRY_LEXICON.filter((c) => counts.has(c.key) && !c.words.some((w) => tokens.includes(w)))
    .map((c) => ({ key: c.key, name: c.name, count: counts.get(c.key) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'fa'))
    .slice(0, take);
  return topics.length >= 2 ? topics : [];
}

/** Names and flags of the countries an article's tags name, at most `take` (spec 16 §5g result row). */
export function countriesOfArticle(tags: string[], take = 2): { name: string; flag: FlagCode | null }[] {
  const keys = countriesOfTags(tags);
  return COUNTRY_LEXICON.filter((c) => keys.includes(c.key))
    .slice(0, take)
    .map((c) => ({ name: c.name, flag: c.flag }));
}
