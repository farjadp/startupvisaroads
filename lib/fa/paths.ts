// ============================================================================
// lib/fa/paths.ts
// The Persian site's path allowlist — the one place that answers
// "does this page exist in Persian?".
//
// /fa is NOT a mirror of /en. Sitemap, hreflang pairing, the middleware
// redirect layer and the autopilot link inventory all read this list, so a
// page cannot be advertised in one place and 404 (or bounce to English) in
// another. Adding a Persian page means adding it here first.
// ============================================================================
import { CRS_TOOL_PATH, FUNDS_TOOL_PATH, TOOLS_HUB_PATH, TOOL_CHECK_PATHS, TOOL_PATHS, type ToolCheckPath } from './tool-paths';
import { RESOURCES_PATH, RESOURCE_DETAIL_PATHS, RESOURCE_PATHS, type ResourceDetailPath } from './resource-paths';

/** Persian paths, locale-agnostic (no `/fa` prefix). `''` is the home page. */
export const FA_PATHS = [
  '',
  '/canada-startup-visa',
  '/canada-startup-visa/requirements',
  '/canada-startup-visa/cost',
  '/canada-startup-visa/designated-organizations',
  '/high-impact-startup-pilot',
  '/pnp',
  '/pnp/bc',
  '/pnp/alberta',
  '/pnp/alberta/foreign-graduate-entrepreneur',
  '/pnp/manitoba',
  '/pnp/new-brunswick',
  '/pnp/nova-scotia',
  '/pnp/pei',
  '/europe/finland',
  '/europe/denmark',
  '/europe/netherlands',
  '/europe/estonia',
  '/europe/italy',
  '/europe/spain',
  '/europe/bulgaria',
  '/europe/belgium',
  '/start-up-chile',
  '/turkey-tech-visa',
  '/israel',
  '/australia',
  '/uk/innovator-founder',
  '/usa-eb2-niw',
  '/usa',
  '/usa/o-1a',
  '/usa/e-2',
  '/usa/why-petitions-fail',
  '/usa/o-1a-eb-1a-niw',
  '/usa/assessment',
  '/usa/founder-readiness',
  '/which-path',
  '/mentorship',
  '/services',
  '/partners',
  '/pricing',
  '/app',
  '/faq',
  '/blog',
  '/about',
  '/contact',
  '/team',
  '/webinar',
  // v2 only, Persian only: the introduction of the idea assessment tool (idea.visaroads.com).
  '/idea-assessment',
  // v2 only, Persian only: its own 30-minute booking (not /book-meeting).
  '/idea-assessment/book',
  // Persian only, noindex: the memorial for Dey 1404 (content/fa/yad.ts, lib/mourning).
  '/yad',
  '/destinations',
  '/book-meeting',
  // Template 24 (17 Dec 2026): the Persian privacy policy and terms (content/fa/legal.ts).
  '/privacy',
  '/terms',
  // v2 only: the tools section (spec tools.md). Checkers are listed one by one in lib/fa/tool-paths.ts.
  '/tools',
  '/tools/express-entry',
  '/tools/settlement-funds',
  ...TOOL_CHECK_PATHS,
  // v2 only: the resource library and one page per resource (specs 17, 18). Slugs in lib/fa/resource-paths.ts.
  RESOURCES_PATH,
  ...RESOURCE_DETAIL_PATHS,
] as const;

export type FaPath = (typeof FA_PATHS)[number];

const FA_SET: ReadonlySet<string> = new Set(FA_PATHS);

/**
 * Persian pages that exist only in website v2 (lib/silk-road/site-v2.ts).
 * They are in FA_PATHS so middleware lets them through, but while the v2
 * switch is off the page itself 404s, and the sitemap, nav and autopilot
 * link inventory leave them out.
 */
export const FA_V2_ONLY: ReadonlySet<string> = new Set(['/idea-assessment', '/idea-assessment/book', '/destinations', '/services', '/book-meeting', '/privacy', '/terms', ...TOOL_PATHS, ...RESOURCE_PATHS]);

/** Should this Persian path be advertised (sitemap, links) given the v2 switch? */
export function isFaListed(path: string, v2: boolean): boolean {
  return v2 || !FA_V2_ONLY.has(normalise(path));
}

/**
 * v2-only pages that, while the switch is off, keep production's behaviour:
 * a 301 to their English page (lib/fa/redirects.ts), not a 404. /services
 * and /book-meeting did this before they joined FA_PATHS (production answers
 * 301 → /en/<path> for both). So do the tools pages: today every /fa/tools
 * URL is 301 → /en/tools…, and with the switch off it stays so. So does
 * /destinations (production: 301 → /en/destinations, 14 Dec 2026). So do
 * the resource pages: production has no /fa/resources and 301s it to
 * /en/resources like any unknown Persian path.
 */
export const FA_V2_OFF_TO_EN: ReadonlySet<string> = new Set(['/destinations', '/services', '/book-meeting', '/privacy', '/terms', ...TOOL_PATHS, ...RESOURCE_PATHS]);

/**
 * Persian pages served with robots noindex,follow and left out of the
 * sitemap. /services: 65% of its text repeats /fa and /fa/mentorship;
 * noindex until Farjad approves original copy (content/fa/silk-road-labels
 * › servicesLabels.noindexTodo). /idea-assessment/book: a form reached
 * from /idea-assessment, nothing to find in search.
 */
export const FA_NOINDEX: ReadonlySet<string> = new Set(['/services', '/idea-assessment/book', '/yad']);

/**
 * The v2 switch, read here directly (not through lib/silk-road/site-v2) so
 * the client bundle inlines it: the English header calls localeSwitchTarget.
 */
function v2On(): boolean {
  return process.env.NEXT_PUBLIC_SITE_V2 === '1';
}

/**
 * English path -> its Persian twin, only while that twin is listed: with the
 * v2 switch off, /en/services must not advertise /fa/services (it 404s).
 */
export function faTwinOf(enPath: string, v2: boolean = v2On()): string | null {
  const fa = EN_TO_FA.get(normalise(enPath));
  return fa !== undefined && isFaListed(fa, v2) ? fa : null;
}

/** Strip one trailing slash so `/faq/` and `/faq` are the same path. */
function normalise(path: string): string {
  if (!path || path === '/') return '';
  return path.endsWith('/') ? path.slice(0, -1) : path;
}

/** Does this locale-agnostic path exist on the Persian site? */
export function isFaPath(path: string): boolean {
  return FA_SET.has(normalise(path));
}

/**
 * Persian path → the English path it forms an hreflang pair with, or null
 * when the page is Persian-only. Only paired paths may emit hreflang
 * alternates; an unpaired Persian page that advertises an English twin sends
 * Google to a page that does not exist.
 */
export const FA_PAIRED: Record<FaPath, string | null> = {
  '': '',
  '/canada-startup-visa': '/startup-visa-canada',
  '/canada-startup-visa/requirements': '/startup-visa-canada/requirements',
  '/canada-startup-visa/cost': '/startup-visa-canada/cost',
  '/canada-startup-visa/designated-organizations': '/startup-visa-canada/designated-organizations',
  '/high-impact-startup-pilot': '/high-impact-startup-pilot',
  '/pnp': '/pnp',
  '/pnp/bc': '/pnp/bc',
  '/pnp/alberta': '/pnp/alberta',
  '/pnp/alberta/foreign-graduate-entrepreneur': '/pnp/alberta/foreign-graduate-entrepreneur',
  '/pnp/manitoba': '/pnp/manitoba',
  '/pnp/new-brunswick': '/pnp/new-brunswick',
  '/pnp/nova-scotia': '/pnp/nova-scotia',
  '/pnp/pei': '/pnp/pei',
  '/europe/finland': '/country/finland',
  '/europe/denmark': '/country/denmark',
  '/europe/netherlands': '/europe/netherlands',
  '/europe/estonia': '/europe/estonia',
  '/europe/italy': '/country/italy',
  '/europe/spain': '/europe/spain',
  '/europe/bulgaria': '/europe/bulgaria',
  '/europe/belgium': '/europe/belgium',
  '/start-up-chile': '/start-up-chile',
  '/turkey-tech-visa': '/country/turkey',
  '/israel': '/country/israel',
  '/australia': '/country/australia',
  '/uk/innovator-founder': '/uk/innovator-founder',
  '/usa-eb2-niw': '/usa/eb2-niw',
  '/usa': '/country/usa',
  '/usa/o-1a': '/usa/o-1a',
  '/usa/e-2': '/usa/e-2',
  '/usa/why-petitions-fail': '/usa/why-petitions-fail',
  '/usa/o-1a-eb-1a-niw': '/usa/o-1a-eb-1a-niw',
  '/usa/assessment': '/usa/assessment',
  '/usa/founder-readiness': '/usa/founder-readiness',
  '/which-path': '/which-path',
  '/mentorship': '/mentorship',
  // v2 only (spec 05 §1.2): same purpose as /en/services, so an honest pair.
  // Unpaired until /fa/services has original copy (FA_NOINDEX): /en/services must not advertise it.
  '/services': null,
  '/partners': '/partners',
  '/pricing': '/pricing',
  '/app': '/app',
  '/faq': '/faq',
  '/blog': '/blog',
  '/about': '/about',
  '/contact': '/contact',
  '/team': '/team',
  // Persian only: /en/webinar redirects here (lib/legacy-redirects EN_TO_FA).
  '/webinar': null,
  // Persian only: /en/idea-assessment redirects here too.
  '/idea-assessment': null,
  '/idea-assessment/book': null,
  '/yad': null,
  // v2 only in Persian; paired with the English route comparison since 17 Dec 2026.
  '/destinations': '/destinations',
  // v2 only (spec 08 §1): the Persian booking page, paired with /en/book-meeting while the switch is on.
  '/book-meeting': '/book-meeting',
  '/privacy': '/privacy',
  '/terms': '/terms',
  // v2 only (spec tools.md): the hub and the CRS calculator have English twins with the same purpose.
  [TOOLS_HUB_PATH]: '/tools',
  [CRS_TOOL_PATH]: '/tools/express-entry',
  // Persian only: no English settlement-funds tool and no English checkers.
  [FUNDS_TOOL_PATH]: null,
  ...(Object.fromEntries(TOOL_CHECK_PATHS.map((p) => [p, null])) as Record<ToolCheckPath, null>),
  // v2 only, Persian only (specs 17, 18): no English library.
  [RESOURCES_PATH]: null,
  ...(Object.fromEntries(RESOURCE_DETAIL_PATHS.map((p) => [p, null])) as Record<ResourceDetailPath, null>),
};

/** English path -> Persian path, derived from FA_PAIRED so there is one table. */
export const EN_TO_FA: ReadonlyMap<string, string> = new Map(
  (Object.entries(FA_PAIRED) as [FaPath, string | null][])
    .filter((e): e is [FaPath, string] => e[1] !== null)
    .map(([fa, en]) => [en, fa]),
);

/**
 * Where the language switcher should send the reader.
 *
 * The two sites do not mirror each other, so "same path, other locale" is
 * wrong more often than it is right: it would 301 straight back (the reader
 * clicks FA and nothing happens) or 404. Paired pages switch to their twin;
 * everything else lands on the other site's home. Blog articles are
 * single-locale, so they go to the other site's blog index.
 */
export function localeSwitchTarget(path: string, to: 'en' | 'fa'): string {
  const clean = normalise(path);
  if (clean.startsWith('/blog/')) return '/blog';
  // Data reports routes have their own sitemap entries and share paths across locales.
  if (clean === '/data-reports' || clean === '/data-reports/rcip-employers') return clean;
  if (to === 'fa') return faTwinOf(clean) ?? (isFaPath(clean) && isFaListed(clean, v2On()) ? clean : '');
  return FA_PAIRED[clean as FaPath] ?? '';
}
