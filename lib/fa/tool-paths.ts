// ============================================================================
// lib/fa/tool-paths.ts
// The Persian tools section's paths (website v2, spec design/silk-road/specs/
// tools.md). Plain strings only: lib/fa/paths.ts reads this file, and the
// middleware reads that one, so nothing heavy may be imported here.
//
// One route checker per routes-v2 route that has a Persian guide and is open
// or limited (lib/fa/route-finder GUIDE_FOR). A test keeps this list and the
// data in step. Held back on purpose:
//   - ca-start-up-visa: paused; a paused route shows only its reason, so a
//     whole checker page would have nothing to check.
//   - il-innovation-visa: Israel's data and content wait for Farjad's
//     approval (14 Dec 2026); no new Israel page until then.
//   - us-international-entrepreneur-rule: no criterion the engine can
//     score, so a checker would have nothing to check.
// ============================================================================

export const TOOLS_HUB_PATH = '/tools';
export const CRS_TOOL_PATH = '/tools/express-entry';
export const FUNDS_TOOL_PATH = '/tools/settlement-funds';
/** The route map is the existing /which-path page (its URL and equity are kept). */
export const ROUTE_MAP_PATH = '/which-path';
/** The page that introduces the idea assessment tool (idea.visaroads.com). */
export const IDEA_TOOL_PATH = '/idea-assessment';

/** Checker slug → routes-v2 route key. Slugs are readable English, as the rest of the /fa URLs. */
export const TOOL_CHECKS = {
  'canada-alberta-entrepreneur': 'ca-pnp-alberta',
  'canada-manitoba-entrepreneur': 'ca-pnp-manitoba',
  'canada-new-brunswick-entrepreneur': 'ca-pnp-new-brunswick',
  'canada-nova-scotia-entrepreneur': 'ca-pnp-nova-scotia',
  'canada-pei-entrepreneur': 'ca-pnp-pei',
  'usa-eb2-niw': 'us-eb2-niw',
  'usa-eb1a': 'us-eb1a',
  'usa-o1a': 'us-o1a',
  'denmark-startup': 'dk-startup',
  'finland-startup': 'fi-startup',
  'estonia-startup': 'ee-startup',
  'netherlands-startup': 'nl-startup',
  'italy-startup': 'it-startup',
  'spain-entrepreneur': 'es-entrepreneur',
  'bulgaria-startup': 'bg-startup-visa',
  'turkey-tech-visa': 'tr-tech-visa',
  'australia-niv': 'au-niv',
} as const;

export type ToolCheckSlug = keyof typeof TOOL_CHECKS;
export type ToolCheckPath = `/tools/check/${ToolCheckSlug}`;

/** Route keys with a Persian guide that deliberately get no checker yet (see the header). */
export const CHECKS_HELD: Readonly<Record<string, 'paused' | 'awaiting-approval' | 'nothing-checkable'>> = {
  'ca-start-up-visa': 'paused',
  'il-innovation-visa': 'awaiting-approval',
  // Every criterion of the US entrepreneur parole is the authority's to judge: nothing to check.
  'us-international-entrepreneur-rule': 'nothing-checkable',
};

export const TOOL_CHECK_SLUGS = Object.keys(TOOL_CHECKS) as ToolCheckSlug[];

export const checkPath = (slug: ToolCheckSlug): ToolCheckPath => `/tools/check/${slug}`;

export const TOOL_CHECK_PATHS: ToolCheckPath[] = TOOL_CHECK_SLUGS.map(checkPath);

/** Route key → checker slug. */
export const CHECK_SLUG_FOR: Readonly<Record<string, ToolCheckSlug>> = Object.fromEntries(
  (Object.entries(TOOL_CHECKS) as [ToolCheckSlug, string][]).map(([slug, key]) => [key, slug]),
);

export const isToolCheckSlug = (s: string): s is ToolCheckSlug => Object.prototype.hasOwnProperty.call(TOOL_CHECKS, s);

/** Every Persian path of the tools section, the route map excepted (it already exists). */
export const TOOL_PATHS = [TOOLS_HUB_PATH, CRS_TOOL_PATH, FUNDS_TOOL_PATH, ...TOOL_CHECK_PATHS] as const;
