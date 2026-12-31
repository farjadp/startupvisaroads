// ============================================================================
// lib/silk-road/route-compare.ts
// The route comparison on /en/destinations and /fa/destinations (17 Dec 2026):
// every route in lib/routes-v2 (the app's official-source data) as one row.
//
// Nothing is typed here that the route data does not hold. Each row reads the
// route's own name, agency, status, money lines, processing and residence
// lines, criteria and sources. Derived values are plain arithmetic and are
// labelled where they are shown:
//   · `usd`: the route's FIRST money line, converted at the ECB rates in
//     lib/fx.ts (the app's Funds tool rates), a monthly line × 12;
//   · counts of criteria, deciding criteria (weight 3) and sources;
//   · badges: the lowest first money line and the shortest criteria list
//     within a route type, the most sources overall.
// Server and client: pure data, no imports of page content.
// ============================================================================
import { ROUTES_V2, type RouteV2, type V2Country, type V2Family } from '@/lib/routes-v2';
import type { MoneyBasis, RouteStatus, V2Currency } from '@/lib/routes-v2/types';
import { FX, toUsdExact } from '@/lib/fx';
import { isFaListed } from '@/lib/fa/paths';
import { pageState } from '@/lib/i18n/paths';

export type CompareLocale = 'en' | 'fa' | 'ru';

/**
 * Russian words of the table (content/i18n/routes-v2.ru.json, 31 Dec 2026),
 * by route key: only the fields the table shows. Passed in by the server
 * wrapper, so the English and Persian bundles never carry it.
 */
export type RouteWordsRu = Record<string, { name: string; agency: string; fact: string; processing?: string; pr: string; money: Record<string, string>; blocked?: string }>;

/** How the first money line is put on one axis: one-off, per year, or 12 × a monthly line. */
export type UsdBasis = 'once' | 'year' | 'month12' | 'prevYear';

export type BadgeKey = 'lowestMoney' | 'shortestList' | 'bestSourced';

export type MoneyView = { label: string; amount: number; currency: V2Currency; basis: MoneyBasis };

export type RouteRow = {
  key: string;
  country: V2Country;
  family: V2Family;
  status: RouteStatus;
  name: string;
  agency: string;
  fact: string;
  processing: string | null;
  pr: string;
  money: MoneyView[];
  /** The first money line in about USD on its basis; null when the route lists no money. */
  usd: number | null;
  usdBasis: UsdBasis | null;
  /** Money lines after the first whose label names a spouse, child or family member. */
  familyLines: MoneyView[];
  criteria: number;
  deciding: number;
  sources: number;
  /** Latest `checked` date across the route's sources (ISO). */
  checked: string;
  verified: boolean;
  blocked: { codes: string[]; reason: string } | null;
  /** The guide on this site for the route, in this locale; null when none. */
  href: string | null;
  badges: BadgeKey[];
};

/** Family money lines (English label). Not "partner" alone: Türkiye's partner capital is a business partner. */
const FAMILY_RE = /famil|spouse|child|dependa|dependen/i;

function t(l: { en: string; fa?: string }, locale: CompareLocale, ru?: string): string {
  if (locale === 'ru') return ru ?? l.en;
  return locale === 'fa' ? l.fa ?? l.en : l.en;
}

export function usdOf(route: RouteV2): { usd: number; basis: UsdBasis } | null {
  const first = route.money[0];
  if (!first) return null;
  const base = toUsdExact(first.amount, first.currency);
  if (first.basis === 'month') return { usd: Math.round(base * 12), basis: 'month12' };
  if (first.basis === 'year' || first.basis === 'perYear') return { usd: Math.round(base), basis: 'year' };
  if (first.basis === 'prevYearIncome') return { usd: Math.round(base), basis: 'prevYear' };
  return { usd: Math.round(base), basis: 'once' };
}

/** English guide pages per route, then per country (checked live 17 Dec 2026, all 200). */
const EN_ROUTE_HREF: Record<string, string> = {
  'ca-start-up-visa': '/startup-visa-canada',
  'ca-pnp-nova-scotia': '/pnp/nova-scotia',
  'ca-pnp-new-brunswick': '/pnp/new-brunswick',
  'ca-pnp-alberta': '/pnp/alberta',
  'ca-pnp-manitoba': '/pnp/manitoba',
  'ca-pnp-pei': '/pnp/pei',
  'ca-express-entry': '/tools/express-entry',
  'us-eb2-niw': '/usa/eb2-niw',
  'us-eb1a': '/usa/eb1',
  'us-o1a': '/usa/o-1a',
};
const EN_COUNTRY_HREF: Partial<Record<V2Country, string>> = {
  CA: '/country/canada',
  US: '/country/usa',
  DK: '/country/denmark',
  FI: '/country/finland',
  EE: '/europe/estonia',
  NL: '/europe/netherlands',
  IT: '/country/italy',
  TR: '/country/turkey',
  IL: '/country/israel',
  AE: '/country/uae',
  AU: '/country/australia',
  ES: '/europe/spain',
  BG: '/europe/bulgaria',
};
/** Persian guide pages (lib/fa/paths FA_PATHS), per route then per country. */
const FA_ROUTE_HREF: Record<string, string> = {
  'ca-start-up-visa': '/canada-startup-visa',
  'ca-pnp-nova-scotia': '/pnp/nova-scotia',
  'ca-pnp-new-brunswick': '/pnp/new-brunswick',
  'ca-pnp-alberta': '/pnp/alberta',
  'ca-pnp-manitoba': '/pnp/manitoba',
  'ca-pnp-pei': '/pnp/pei',
  'ca-express-entry': '/tools/express-entry',
  'us-eb2-niw': '/usa-eb2-niw',
  'us-o1a': '/usa/o-1a',
};
const FA_COUNTRY_HREF: Partial<Record<V2Country, string>> = {
  CA: '/pnp',
  US: '/usa',
  DK: '/europe/denmark',
  FI: '/europe/finland',
  EE: '/europe/estonia',
  NL: '/europe/netherlands',
  IT: '/europe/italy',
  ES: '/europe/spain',
  BG: '/europe/bulgaria',
  TR: '/turkey-tech-visa',
  IL: '/israel',
  AU: '/australia',
};

export function guideHref(route: RouteV2, locale: CompareLocale, faV2 = true): string | null {
  if (locale === 'en') return EN_ROUTE_HREF[route.key] ?? EN_COUNTRY_HREF[route.country] ?? null;
  // Russian: only a guide that has a Russian version (lib/i18n/paths.ts); no link to a page that would 301.
  if (locale === 'ru') {
    const href = EN_ROUTE_HREF[route.key] ?? EN_COUNTRY_HREF[route.country] ?? null;
    return href && pageState('ru', href) !== 'absent' ? href : null;
  }
  const href = FA_ROUTE_HREF[route.key] ?? FA_COUNTRY_HREF[route.country] ?? null;
  return href && isFaListed(href, faV2) ? href : null;
}

function latest(dates: string[]): string {
  return dates.reduce((a, b) => (b > a ? b : a), '');
}

/** Every route, in the data's order, read in one locale. */
export function buildRouteRows(locale: CompareLocale, routes: RouteV2[] = ROUTES_V2, faV2 = true, ruWords: RouteWordsRu = {}): RouteRow[] {
  const rows: RouteRow[] = routes.map((r) => {
    const w = locale === 'ru' ? ruWords[r.key] : undefined;
    if (locale === 'ru' && !w) throw new Error(`route-compare: no Russian words for ${r.key} (scripts/i18n/routes-v2-extract.ts)`);
    const money = r.money.map((m) => ({ label: t(m.label, locale, w?.money[m.key]), amount: m.amount, currency: m.currency, basis: m.basis }));
    const u = usdOf(r);
    return {
      key: r.key,
      country: r.country,
      family: r.family,
      status: r.status,
      name: t(r.name, locale, w?.name),
      agency: t(r.agency, locale, w?.agency),
      fact: t(r.fact, locale, w?.fact),
      processing: r.processing ? t(r.processing.text, locale, w?.processing) : null,
      pr: t(r.pr, locale, w?.pr),
      money,
      usd: u?.usd ?? null,
      usdBasis: u?.basis ?? null,
      familyLines: r.money.filter((m, i) => i > 0 && FAMILY_RE.test(m.label.en)).map((m) => ({ label: t(m.label, locale, w?.money[m.key]), amount: m.amount, currency: m.currency, basis: m.basis })),
      criteria: r.criteria.length,
      deciding: r.criteria.filter((c) => c.weight === 3).length,
      sources: r.sources.length,
      checked: latest(r.sources.map((s) => s.checked)),
      verified: r.verified,
      blocked: r.blockedCitizenships ? { codes: r.blockedCitizenships.codes, reason: t(r.blockedCitizenships.reason, locale, w?.blocked) } : null,
      href: guideHref(r, locale, faV2),
      badges: [],
    };
  });
  return withBadges(rows);
}

/**
 * Badges, from the rows alone. Within a route type (closed routes left out):
 * the lowest first money line, and the fewest published criteria (one
 * or two winners), each only when the type has at least three candidates and
 * the lowest figure has a single winner. Overall:
 * the route(s) citing the most official sources.
 */
export function withBadges(rows: RouteRow[]): RouteRow[] {
  const add = new Map<string, BadgeKey[]>();
  const push = (key: string, b: BadgeKey) => add.set(key, [...(add.get(key) ?? []), b]);
  const families = [...new Set(rows.map((r) => r.family))];
  for (const f of families) {
    const live = rows.filter((r) => r.family === f && r.status !== 'closed');
    const withMoney = live.filter((r) => r.usd !== null);
    if (withMoney.length >= 3) {
      const min = Math.min(...withMoney.map((r) => r.usd!));
      const winners = withMoney.filter((r) => r.usd === min);
      if (winners.length === 1) push(winners[0].key, 'lowestMoney');
    }
    if (live.length >= 3) {
      const min = Math.min(...live.map((r) => r.criteria));
      const winners = live.filter((r) => r.criteria === min);
      if (winners.length <= 2) for (const w of winners) push(w.key, 'shortestList');
    }
  }
  const most = Math.max(...rows.map((r) => r.sources));
  for (const r of rows) if (r.sources === most) push(r.key, 'bestSourced');
  return rows.map((r) => ({ ...r, badges: add.get(r.key) ?? [] }));
}

// ---- The "which fits you" quick filter -------------------------------------

export type Goal = 'any' | 'startup' | 'business' | 'talent' | 'study';
export type Budget = 'any' | 25_000 | 100_000 | 500_000;
export type Fit = { goal: Goal; budget: Budget; passport: string; openOnly: boolean };

export const NO_FIT: Fit = { goal: 'any', budget: 'any', passport: 'other', openOnly: false };

const GOAL_FAMILIES: Record<Exclude<Goal, 'any'>, V2Family[]> = {
  startup: ['startup'],
  business: ['entrepreneur'],
  talent: ['talent', 'express'],
  study: ['study'],
};

export function isFitActive(fit: Fit): boolean {
  return fit.goal !== 'any' || fit.budget !== 'any' || fit.passport !== 'other' || fit.openOnly;
}

/**
 * Does a route match the answers? A route with no money line passes the
 * budget question (the data names no figure). A route closed to the chosen
 * passport never matches; a closed or paused route never matches.
 */
export function fits(row: RouteRow, fit: Fit): boolean {
  // A closed or paused route takes no applications, so it never fits.
  if (row.status === 'closed' || row.status === 'paused') return false;
  if (fit.openOnly && row.status !== 'open') return false;
  if (fit.goal !== 'any' && !GOAL_FAMILIES[fit.goal].includes(row.family)) return false;
  if (fit.budget !== 'any' && row.usd !== null && row.usd > fit.budget) return false;
  if (row.blocked && row.blocked.codes.includes(fit.passport)) return false;
  return true;
}

/** Passports that some route is closed to, for the quick filter's choices. */
export function blockedPassports(rows: RouteRow[]): string[] {
  return [...new Set(rows.flatMap((r) => r.blocked?.codes ?? []))].sort();
}

// ---- Sorting -----------------------------------------------------------------

export type SortKey = 'country' | 'route' | 'type' | 'status' | 'money' | 'criteria' | 'sources' | 'checked';
export type SortDir = 'asc' | 'desc';

const STATUS_ORDER: Record<RouteStatus, number> = { open: 0, limited: 1, paused: 2, closed: 3 };
const FAMILY_ORDER: Record<V2Family, number> = { startup: 0, entrepreneur: 1, talent: 2, express: 3, study: 4 };

export function sortRows(rows: RouteRow[], key: SortKey, dir: SortDir, countryName: (c: V2Country) => string, collator: Intl.Collator): RouteRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  const value = (r: RouteRow): number | string | null => {
    switch (key) {
      case 'country':
        return countryName(r.country);
      case 'route':
        return r.name;
      case 'type':
        return FAMILY_ORDER[r.family];
      case 'status':
        return STATUS_ORDER[r.status];
      case 'money':
        return r.usd;
      case 'criteria':
        return r.criteria;
      case 'sources':
        return r.sources;
      case 'checked':
        return r.checked;
    }
  };
  return rows
    .map((r, i) => ({ r, i, v: value(r) }))
    .sort((a, b) => {
      // Rows without a value (no money line) always go last.
      if (a.v === null && b.v === null) return a.i - b.i;
      if (a.v === null) return 1;
      if (b.v === null) return -1;
      const c = typeof a.v === 'number' && typeof b.v === 'number' ? a.v - b.v : collator.compare(String(a.v), String(b.v));
      return c !== 0 ? c * sign : a.i - b.i;
    })
    .map((x) => x.r);
}

export const FX_DATE = FX.date;
export const FX_SOURCE = FX.source;
