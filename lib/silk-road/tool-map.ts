// ============================================================================
// lib/silk-road/tool-map.ts
// One mapping decides which tool card appears where (spec design/silk-road/
// specs/tools.md §6). Pure and small: guides, articles and the booking page
// call it; nothing else picks a tool.
//
//   guide path      → its route's checker   (fallback: the route map)
//   article         → the guide it links to → that checker; else its
//                     category → a checker or calculator (fallback: the map)
//   booking page    → the route map
// ============================================================================
import { CHECK_SLUG_FOR, CRS_TOOL_PATH, FUNDS_TOOL_PATH, ROUTE_MAP_PATH, checkPath, type ToolCheckSlug } from '@/lib/fa/tool-paths';
import { GUIDE_FOR } from '@/lib/fa/route-finder';

export type ToolKind = 'check' | 'crs' | 'funds' | 'map';

export type ToolTarget = { kind: ToolKind; href: string; slug?: ToolCheckSlug; routeKey?: string };

export const MAP_TOOL: ToolTarget = { kind: 'map', href: ROUTE_MAP_PATH };
export const CRS_TOOL: ToolTarget = { kind: 'crs', href: CRS_TOOL_PATH };
export const FUNDS_TOOL: ToolTarget = { kind: 'funds', href: FUNDS_TOOL_PATH };

/** Persian guide path → route key (GUIDE_FOR inverted; a guide shared by two routes keeps the first). */
const ROUTE_OF_GUIDE: ReadonlyMap<string, string> = new Map(
  Object.entries(GUIDE_FOR)
    .reverse()
    .map(([key, path]) => [path, key]),
);

/** The checker of a route, when it has one. */
export function checkerFor(routeKey: string): ToolTarget | null {
  const slug = CHECK_SLUG_FOR[routeKey];
  return slug ? { kind: 'check', href: checkPath(slug), slug, routeKey } : null;
}

/** A guide's tool: its route's checker, else the route map. */
export function toolForGuide(path: string): ToolTarget {
  const key = ROUTE_OF_GUIDE.get(path.replace(/^\/fa(?=\/|$)/, '').replace(/\/$/, ''));
  return (key && checkerFor(key)) || MAP_TOOL;
}

/**
 * Category slug → tool, for articles that link to no guide. Country
 * categories point at their startup checker; work and skilled migration at
 * the CRS calculator; family life abroad at the funds tool.
 */
const CATEGORY_TOOL: Readonly<Record<string, () => ToolTarget | null>> = {
  'work-and-skilled-immigration': () => CRS_TOOL,
  'life-and-family-abroad': () => FUNDS_TOOL,
  'study-abroad': () => FUNDS_TOOL,
  finland: () => checkerFor('fi-startup'),
  denmark: () => checkerFor('dk-startup'),
  netherlands: () => checkerFor('nl-startup'),
  estonia: () => checkerFor('ee-startup'),
  italy: () => checkerFor('it-startup'),
  turkiye: () => checkerFor('tr-tech-visa'),
  turkey: () => checkerFor('tr-tech-visa'),
  australia: () => checkerFor('au-niv'),
};

/** An article's tool: the guide it links to, then its category, then the route map. */
export function toolForArticle(a: { guideHref?: string | null; categorySlug?: string | null }): ToolTarget {
  if (a.guideHref) {
    const t = toolForGuide(a.guideHref);
    if (t.kind !== 'map') return t;
  }
  const byCategory = a.categorySlug ? CATEGORY_TOOL[a.categorySlug]?.() : null;
  return byCategory ?? MAP_TOOL;
}

/** The booking page's tool. */
export const toolForBooking = (): ToolTarget => MAP_TOOL;

// ---------------------------------------------------------------------------
// Where the card goes
// ---------------------------------------------------------------------------
const REQUIREMENTS = /شرایط|شرط|پیش‌نیاز|واجد|الزام|معیار/;

/**
 * The guide section the card follows: the first whose heading is about
 * requirements; else the second section; never past the last.
 */
export function requirementsIndex(headings: string[]): number {
  if (!headings.length) return -1;
  const i = headings.findIndex((h) => REQUIREMENTS.test(h));
  return i >= 0 ? i : Math.min(1, headings.length - 1);
}

/**
 * Where to put the one inline card in an article body: before the third
 * top-level <h2> (so after the second h2's section); with fewer than three
 * h2, at the first block boundary past 40% of the HTML. Returns a string
 * offset at a top-level tag start, or -1 when the body is too short.
 */
export function articleInsertAt(html: string): number {
  const h2 = [...html.matchAll(/<h2[\s>]/g)].map((m) => m.index ?? -1);
  if (h2.length >= 3) return h2[2];
  // Block starts at depth 0 only: the body is a flat list of blocks after normaliseBody.
  const blocks = topLevelStarts(html);
  if (blocks.length < 4) return -1;
  const target = html.length * 0.4;
  const at = blocks.find((i) => i >= target);
  return at ?? -1;
}

const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'wbr', 'area', 'col', 'embed', 'track', 'base', 'param']);

/** Offsets of the body's top-level element starts. */
export function topLevelStarts(html: string): number[] {
  const out: number[] = [];
  let depth = 0;
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const closing = m[1] === '/';
    const name = m[2].toLowerCase();
    const selfClosing = m[3] === '/' || VOID.has(name);
    if (closing) depth = Math.max(0, depth - 1);
    else {
      if (depth === 0) out.push(m.index);
      if (!selfClosing) depth += 1;
    }
  }
  return out;
}
