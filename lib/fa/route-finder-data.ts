// ============================================================================
// lib/fa/route-finder-data.ts
// Server side of the /fa/which-path route finder: the slim route list built
// from lib/routes-v2 (the app's data) and its extras. Import this only from
// server code (the page and the lead action); the client receives the
// result as a prop, so the full route files never reach the browser.
// ============================================================================
import { ROUTES_V2 } from '@/lib/routes-v2';
import { extrasOf } from '@/lib/routes-v2/extras';
import { toFinderRoute, recommendableCountries, type FinderRoute } from './route-finder';

let cache: FinderRoute[] | null = null;

export function finderRoutes(): FinderRoute[] {
  if (!cache) cache = ROUTES_V2.map((r) => toFinderRoute(r, extrasOf(r.key)));
  return cache;
}

/** The h1's number: countries with an open or limited route the finder can recommend and a Persian guide. */
export const finderCountryCount = (): number => recommendableCountries(finderRoutes());
