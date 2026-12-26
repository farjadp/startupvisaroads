// ============================================================================
// lib/fa/en-only-paths.ts
// Pages that exist in English and have no Persian page at the same path. The
// middleware sends /fa/<one of these> to English with a 301; any other unknown
// /fa address gets the Persian 404 (lib/fa/redirects.ts).
//
// Plain strings only: the middleware reads this file. A test compares the list
// with the page files in app/[locale]/(public), so a new English page that is
// missing here fails the build check instead of 404ing in Persian.
// ============================================================================
export const EN_ONLY_PATHS: ReadonlySet<string> = new Set([
  '/c10-work-permit',
  '/country',
  '/country/australia',
  '/country/canada',
  '/country/denmark',
  '/country/finland',
  '/country/israel',
  '/country/italy',
  '/country/turkey',
  '/country/uae',
  '/country/usa',
  '/landing',
  '/landing/pnp-landing',
  '/landing/pnp-landing/pnp-brochure',
  '/landing/pnp-landing/pnp-farsi',
  '/login',
  '/pnp/newfoundland',
  '/pnp/ontario',
  '/pnp/saskatchewan',
  '/startup-visa-canada',
  '/startup-visa-canada/cost',
  '/startup-visa-canada/designated-organizations',
  '/startup-visa-canada/requirements',
  '/startupworkpermit',
  '/unsubscribe',
  '/usa/eb1',
  '/usa/eb2-niw',
  '/usa/eb5',
]);
