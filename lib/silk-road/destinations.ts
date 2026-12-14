// ============================================================================
// lib/silk-road/destinations.ts
// The /fa/destinations catalogue's rules (spec 01 §5), free of React and of
// content imports so the client component can use them and tests can hold
// them: region groups, Persian search normalisation, matching, the URL state
// (region + compare pair only, never the search text) and the compare pair.
// ============================================================================

export type Region = 'europe' | 'americas' | 'other';
export type RegionFilter = Region | 'all';

/** Stitch's three groups (spec 01 §5‌ب, decided 14 Dec 2026). Keys are atlas keys. */
export const REGION_OF: Record<string, Region> = {
  denmark: 'europe',
  netherlands: 'europe',
  finland: 'europe',
  estonia: 'europe',
  italy: 'europe',
  spain: 'europe',
  belgium: 'europe',
  bulgaria: 'europe',
  uk: 'europe',
  canada: 'americas',
  usa: 'americas',
  chile: 'americas',
  turkey: 'other',
  australia: 'other',
  israel: 'other',
};

export const REGIONS: readonly Region[] = ['europe', 'americas', 'other'];

export function regionOf(key: string): Region {
  const r = REGION_OF[key];
  if (!r) throw new Error(`destinations: no region for ${key}`);
  return r;
}

const DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/**
 * One form for search on both sides: Arabic ي/ك/ة → Persian ی/ک/ه, no
 * zero-width non-joiner, tatweel or diacritics (Arabic harakat and Latin
 * accents, so «Türkiye» = «turkiye» and «آ» = «ا»), Persian and Arabic
 * digits → Latin, lower case, single spaces, trimmed.
 */
export function normaliseFa(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٟ]/g, '')
    .replace(/[‌‍‎‏ـ]/g, '')
    .replace(/ي/g, 'ی')
    .replace(/ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/[أإٱ]/g, 'ا')
    .replace(/[۰-۹]/g, (d) => String(DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .toLowerCase()
    // «O-1A», «o1a» and «o 1a»-style typing meet: hyphens and dashes drop out.
    .replace(/[-‐‑–—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** What a search query is matched against (normalised once, server or client). */
export type Searchable = { haystack: string };

/** Every word of the query must appear somewhere in the entry's fields. */
export function matches(entry: Searchable, query: string): boolean {
  const q = normaliseFa(query);
  if (!q) return true;
  return q.split(' ').every((w) => entry.haystack.includes(w));
}

/** The joined, normalised search text of one destination. */
export function haystackOf(fields: (string | null | undefined)[]): string {
  return normaliseFa(fields.filter(Boolean).join(' | '));
}

export type Pair = readonly [string, string | null];
export type UrlState = { region: RegionFilter; pair: Pair | null };

type Params = { get(name: string): string | null };

/**
 * Reads ?region= and ?compare= . Unknown values are ignored, a repeated key
 * is dropped, more than two keys are cut to two.
 */
export function parseState(params: Params, keys: readonly string[]): UrlState {
  const r = params.get('region');
  const region: RegionFilter = r && (REGIONS as readonly string[]).includes(r) ? (r as Region) : 'all';
  const raw = (params.get('compare') ?? '').split(',').map((k) => k.trim().toLowerCase());
  const picked = raw.filter((k, i) => keys.includes(k) && raw.indexOf(k) === i).slice(0, 2);
  const pair: Pair | null = picked.length ? [picked[0], picked[1] ?? null] : null;
  return { region, pair };
}

/** The query string for a state ('' for the default), only listed values. */
export function serialiseState({ region, pair }: UrlState): string {
  const parts: string[] = [];
  if (region !== 'all') parts.push(`region=${region}`);
  if (pair) parts.push(`compare=${pair[1] ? `${pair[0]},${pair[1]}` : pair[0]}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

/**
 * A card's «compare» press (spec 01 §5‌د): closed → [k, –]; k already in the
 * pair → unchanged; otherwise k becomes the second, the first stays.
 */
export function pick(pair: Pair | null, k: string): Pair {
  if (!pair) return [k, null];
  if (pair[0] === k || pair[1] === k) return pair;
  return [pair[0], k];
}

/** A picker's change. Choosing what the other slot holds swaps the two. */
export function setSlot(pair: Pair, slot: 0 | 1, k: string | null): Pair {
  if (slot === 0) {
    if (!k) return pair;
    if (k === pair[1]) return [k, pair[0]];
    return [k, pair[1]];
  }
  if (k === pair[0]) return pair[1] ? [pair[1], pair[0]] : pair;
  return [pair[0], k];
}

export function swap(pair: Pair): Pair {
  return pair[1] ? [pair[1], pair[0]] : pair;
}

export function clearSecond(pair: Pair): Pair {
  return [pair[0], null];
}

/** Which slot (1 or 2) a destination holds, for its card's tab and label. */
export function slotOf(pair: Pair | null, k: string): 1 | 2 | null {
  if (!pair) return null;
  if (pair[0] === k) return 1;
  if (pair[1] === k) return 2;
  return null;
}

/**
 * The destination a guide path compares from (spec 01 §8‌ج): the atlas entry
 * whose guide it is, the provinces, the pilot and the federal SUV → canada,
 * every /usa page → usa. Null for pages that are not a destination guide.
 */
export function compareKeyFor(path: string, atlas: readonly { key: string; href: string }[]): string | null {
  const p = path.replace(/\/+$/, '') || '/';
  const own = atlas.find((d) => d.href === p);
  if (own) return own.key;
  if (p.startsWith('/pnp/') || p === '/high-impact-startup-pilot' || p === '/canada-startup-visa' || p.startsWith('/canada-startup-visa/')) return 'canada';
  if (p.startsWith('/usa/')) return 'usa';
  return null;
}

/** /destinations?compare=key#compare */
export const compareHref = (key: string) => `/destinations?compare=${key}#compare`;
