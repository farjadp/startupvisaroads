// ============================================================================
// lib/silk-road/guide-index.ts
// The guides and tools a magazine search can also find (spec 16 §5d), built
// once from content that already exists. No title is composed here:
//   · guides: every Persian link of the header's destinations panel
//     (lib/nav.ts) that is a listed Persian page; its title is the atlas
//     guide-link text when the link is an atlas destination, else the nav
//     label exactly as written; region and status are the nav's own;
//   · tools: /which-path and /usa/assessment, titled by the head of their
//     own Persian <title> (guideHead).
// No database, no article content, no country guessed for an article.
// Tested in lib/silk-road/__tests__/guide-index.test.ts.
// ============================================================================
import { NAV } from '@/lib/nav';
import { FA_PATHS, isFaListed } from '@/lib/fa/paths';
import { buildAtlas, guideHead } from '@/lib/silk-road/atlas';
import { haystackOf, matches, normaliseFa } from '@/lib/silk-road/destinations';
import { finder } from '@/content/fa/which-path';
import { page as usaAssessment } from '@/content/fa/usa-assessment';

export type GuideHit = { href: string; title: string; kind: 'guide' | 'tool'; region: string | null; status: string | null };
type GuideEntry = GuideHit & { haystack: string; names: string[] };

/** Most hits the results page shows (spec 16 §5d); more link to /destinations. */
export const GUIDE_HITS_MAX = 6;
/** Statuses that always sort last: the programme is not open to a new applicant. */
const LAST: ReadonlySet<string> = new Set(['متوقف', 'باز نیست']);

const PATHS: ReadonlySet<string> = new Set(FA_PATHS);

export function buildGuideIndex(): GuideEntry[] {
  const atlas = buildAtlas();
  const guides: GuideEntry[] = NAV.fa.regions.flatMap((region) =>
    region.links
      .filter((l) => PATHS.has(l.href) && isFaListed(l.href, true))
      .map((l) => {
        const a = atlas.find((e) => e.href === l.href);
        const title = a ? a.linkText : l.label;
        return {
          href: l.href,
          title,
          kind: 'guide' as const,
          region: region.title,
          status: l.status ?? null,
          haystack: haystackOf([title, l.label, region.title, a?.name, a?.title]),
          names: [l.label, a?.name].filter((x): x is string => Boolean(x)).map(normaliseFa),
        };
      }),
  );
  const tools: GuideEntry[] = [
    { href: '/which-path', title: guideHead(finder.meta.title) },
    { href: '/usa/assessment', title: guideHead(usaAssessment.title) },
  ].map((t) => ({ ...t, kind: 'tool' as const, region: null, status: null, haystack: haystackOf([t.title]), names: [] }));
  return [...guides, ...tools];
}

let cached: GuideEntry[] | null = null;
/** The index, computed once per server instance. */
export function guideIndex(): GuideEntry[] {
  cached ??= buildGuideIndex();
  return cached;
}

/**
 * Guides and tools for a query: every word present; an exact name first
 * («کانادا» → the provinces guide), then nav order; paused and closed
 * programmes always last. `total` counts every match, `hits` the first six.
 */
export function searchGuides(q: string, index: GuideEntry[] = guideIndex()): { hits: GuideHit[]; total: number } {
  const query = normaliseFa(q);
  if (!query) return { hits: [], total: 0 };
  // Rank: exact name, then the words in the guide's own title, then a
  // region-only match (a province found through «کانادا»).
  // Among region-only matches a top-level programme (/high-impact-startup-pilot)
  // outranks a sub-page of another hit (/pnp/bc).
  const rank = (e: GuideEntry) =>
    e.names.includes(query) ? 0
      : matches({ haystack: haystackOf([e.title]) }, query) ? 1
        : e.href.split('/').filter(Boolean).length === 1 ? 2 : 3;
  const found = index
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => matches(e, query))
    .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i);
  const open = found.filter(({ e }) => !LAST.has(e.status ?? ''));
  const closed = found.filter(({ e }) => LAST.has(e.status ?? ''));
  // Paused and closed programmes stay last but keep up to two of the six
  // slots, so «کانادا» still shows the paused Start-up Visa.
  const keepClosed = Math.min(closed.length, 2);
  const picked = [...open.slice(0, GUIDE_HITS_MAX - keepClosed), ...closed].slice(0, GUIDE_HITS_MAX);
  const toHit = ({ e }: { e: GuideEntry }): GuideHit => ({ href: e.href, title: e.title, kind: e.kind, region: e.region, status: e.status });
  return { hits: picked.map(toHit), total: found.length };
}
