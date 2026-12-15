// ============================================================================
// lib/fa/resource-paths.ts
// The Persian resource library's paths (website v2, templates 17 and 18).
// Plain strings only: lib/fa/paths.ts reads this file and the middleware
// reads that one, so nothing heavy may be imported here.
//
// One detail page per resource whose `detail` text exists (content/fa/
// resources.ts). A test keeps this list and the registry in step.
// ============================================================================

export const RESOURCES_PATH = '/resources';

/** Detail slugs, in registry order. Each is a real file set in public/fa/downloads/. */
export const RESOURCE_SLUGS = [
  'finland-startup-blueprint-2026',
  'finland-residency-redesign',
  'start-up-chile-big13-checklist',
  'alberta-fges-slides',
] as const;

export type ResourceSlug = (typeof RESOURCE_SLUGS)[number];

export const RESOURCE_DETAIL_PATHS = RESOURCE_SLUGS.map((s) => `${RESOURCES_PATH}/${s}` as const) as readonly `/resources/${ResourceSlug}`[];
export type ResourceDetailPath = (typeof RESOURCE_DETAIL_PATHS)[number];

/** Every path of the library, hub first. */
export const RESOURCE_PATHS: readonly string[] = [RESOURCES_PATH, ...RESOURCE_DETAIL_PATHS];
