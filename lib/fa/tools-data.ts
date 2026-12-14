// ============================================================================
// lib/fa/tools-data.ts
// Server side of the Persian tools (spec design/silk-road/specs/tools.md):
// the checker and funds-tool copies of lib/routes-v2, built once. Import
// only from server code; the client receives the slim copies as props.
// ============================================================================
import { ROUTES_V2, routeV2 } from '@/lib/routes-v2';
import { extrasOf } from '@/lib/routes-v2/extras';
import { GUIDE_FOR } from './route-finder';
import { TOOL_CHECKS, TOOL_CHECK_SLUGS, isToolCheckSlug, type ToolCheckSlug } from './tool-paths';
import { toCheckRoute, type CheckRoute } from './route-check';
import { toFundsRoute, type FundsRoute } from './settlement-funds';

const checks = new Map<ToolCheckSlug, CheckRoute>();

/** The checker's route for a slug, or null for an unknown slug or a route missing from the data. */
export function checkRouteFor(slug: string): CheckRoute | null {
  if (!isToolCheckSlug(slug)) return null;
  const hit = checks.get(slug);
  if (hit) return hit;
  const r = routeV2(TOOL_CHECKS[slug]);
  if (!r) return null;
  const c = toCheckRoute(slug, r, extrasOf(r.key));
  checks.set(slug, c);
  return c;
}

/** Every checker, in TOOL_CHECKS order (the hub groups them by country). */
export function allCheckRoutes(): CheckRoute[] {
  return TOOL_CHECK_SLUGS.map((s) => checkRouteFor(s)).filter((c): c is CheckRoute => c !== null);
}

let funds: FundsRoute[] | null = null;

/** Routes with money to show in the data, in the data's order. */
export function fundsRoutes(): FundsRoute[] {
  if (!funds) funds = ROUTES_V2.map((r) => toFundsRoute(r, extrasOf(r.key)?.funds, GUIDE_FOR[r.key])).filter((f): f is FundsRoute => f !== null);
  return funds;
}
