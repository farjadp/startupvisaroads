// ============================================================================
// lib/fa/route-map.ts
// The /fa/which-path route map (website v2, spec design/silk-road/specs/
// tools.md §2). Not a questionnaire: the reader sets any of eleven filters,
// each «نمی‌دانم» by default, and every route in lib/routes-v2 is placed in
// one group at once. Pure: no React, no storage, no network.
//
// It reuses the route finder's engine pieces (lib/fa/route-finder.ts) so the
// two cannot disagree: the same answer → profile mapping (OPTIONS), the same
// household scaling of money tests, the same team rule, the same closing
// reasons, and the same ranking (compareCards, Farjad's order of 14 Dec 2026).
//
// Trust rules (the app's, unchanged):
//   - a filter left at «نمی‌دانم» is left out of the profile: unscored, never
//     zero. A route with nothing the filters can check is «هنوز سنجیده نشده»,
//     not «فعلاً نه»;
//   - paused, closed and passport-blocked routes get their reason only;
//   - a group is a statement about the published criteria the filters
//     check, never a chance of approval.
// ============================================================================
import { match, type Profile, type ToUsd } from '@/lib/routes-v2/match';
import type { V2Family } from '@/lib/routes-v2/types';
import {
  EU_EEA,
  OPTIONS,
  PERSONAS,
  PERSONA_FAMILIES,
  SKIP,
  card,
  compareCards,
  engineRoute,
  forHousehold,
  optionOf,
  type FinderRoute,
  type Persona,
  type QuestionId,
  type RouteCard,
  type Who,
} from './route-finder';

/** The filters, in panel order (persona last: it only orders the families). */
export const MAP_FILTERS = ['citizenship', 'household', 'english', 'liquid', 'team', 'business', 'degree', 'work', 'jobOffer', 'admission'] as const satisfies readonly QuestionId[];
export type MapFilter = (typeof MAP_FILTERS)[number];

export type MapFilters = { persona?: Persona; answers: Partial<Record<MapFilter, string>> };

/** Every family, in the order shown when no persona is chosen. */
export const ALL_FAMILIES: V2Family[] = ['startup', 'entrepreneur', 'express', 'talent', 'study'];

/**
 * fits: enough of the route is answered (its money/capital conditions and at
 * least half its scoreable conditions) and every answered condition is met
 * («شرط‌های قابل‌سنجش را دارید»); near: the same coverage, none failed, at
 * least one close; partial: nothing failed, but too little is answered to say
 * more («نیمه‌سنجیده», design QA 14 Dec 2026: one answer is never «۱ از ۱»);
 * notNow: at least one failed, or the team rule; unchecked: nothing the
 * filters set can be checked; closed / paused: listed with their reason only.
 */
export type MapStatus = 'fits' | 'near' | 'partial' | 'notNow' | 'unchecked' | 'closed' | 'paused';

export const MAP_GROUPS: MapStatus[] = ['fits', 'near', 'partial', 'notNow', 'unchecked', 'closed', 'paused'];

/** Money and capital the reader must hold or invest: a route is never «fits» while one is unanswered. */
const CAPITAL_FIELDS = new Set(['liquid', 'investment', 'netWorth', 'income']);

/** Of a route's criteria, how many the engine can score, how many the reader answered and met, and how many only the authority judges. */
export type MapTally = { scoreable: number; answered: number; met: number; unanswered: number; judged: number };

/** Why a closed row is closed: the route's own status, the passport, an EU passport (free movement). */
export type ClosedWhy = 'paused' | 'closed' | 'blocked' | 'not-needed';

export type MapGap = { key: string; label: string; state: 'not-yet' | 'close' };

export type MapRow = {
  key: string;
  name: string;
  country: FinderRoute['country'];
  family: V2Family;
  status: MapStatus;
  agency: string;
  guide?: string;
  /** The route's first official source. */
  source?: string;
  /** Runnable rows: the finder's card (rows, display, gates, means, team). */
  card?: RouteCard;
  /** The conditions that keep a row from «fits», in the route's order. */
  gaps: MapGap[];
  /** Closed and paused rows: why, and the reason text (the route's own fact or passport line). */
  closed?: { why: ClosedWhy; reason: string };
  /** The programme's team rule failed (extras.founders). */
  team?: { min?: number; max?: number; founders: number };
  tally?: MapTally;
};

export type MapResult = {
  rows: MapRow[];
  counts: Record<MapStatus, number>;
  /** Families in the order used (persona's first). */
  families: V2Family[];
};

const isSet = (v: string | undefined): v is string => v !== undefined && v !== SKIP && v !== '';

/** The engine's profile and the household from the filters that are set. */
export function mapProfile(f: MapFilters): { profile: Profile; who: Who; teamSet: boolean } {
  const profile: Profile = {};
  const who: Who = { spouse: false, children: 0, founders: 1 };
  for (const q of MAP_FILTERS) {
    const o = optionOf(q, f.answers[q]);
    if (!o) continue;
    Object.assign(profile, o.profile);
    Object.assign(who, o.who);
  }
  return { profile, who, teamSet: isSet(f.answers.team) && optionOf('team', f.answers.team) !== undefined };
}

export function familiesFor(persona?: Persona): V2Family[] {
  if (!persona) return ALL_FAMILIES;
  const first = PERSONA_FAMILIES[persona];
  return [...first, ...ALL_FAMILIES.filter((x) => !first.includes(x))];
}

/** Place every route in its group, each group in the finder's ranking order. */
export function runMap(f: MapFilters, routes: FinderRoute[], toUsd: ToUsd): MapResult {
  const families = familiesFor(f.persona);
  const { profile, who, teamSet } = mapProfile(f);
  const passport = typeof profile.citizenship === 'string' ? profile.citizenship : undefined;
  const rows: MapRow[] = [];

  for (const r of routes) {
    const base = { key: r.key, name: r.name, country: r.country, family: r.family, agency: r.agency, guide: r.guide, source: r.source, gaps: [] as MapGap[] };
    if (r.status === 'paused' || r.status === 'closed') {
      rows.push({ ...base, status: r.status === 'paused' ? 'paused' : 'closed', closed: { why: r.status, reason: r.fact } });
      continue;
    }
    if (passport === 'EU' && EU_EEA.has(r.country)) {
      rows.push({ ...base, status: 'closed', closed: { why: 'not-needed', reason: '' } });
      continue;
    }
    if (passport && r.blocked?.codes.includes(passport)) {
      rows.push({ ...base, status: 'closed', closed: { why: 'blocked', reason: r.blocked.reason } });
      continue;
    }
    const { criteria, means } = forHousehold(r, who);
    const m = match(engineRoute(r, criteria), profile, toUsd);
    const teamFails =
      teamSet && r.founders && ((r.founders.min !== undefined && who.founders < r.founders.min) || (r.founders.max !== undefined && who.founders > r.founders.max));
    if (m.pct === null) {
      rows.push({ ...base, status: teamFails ? 'notNow' : 'unchecked', ...(teamFails ? { team: { ...r.founders, founders: who.founders } } : {}) });
      continue;
    }
    const c = card(r, m, criteria, means, who, teamSet);
    const gaps: MapGap[] = c.rows.filter((x) => x.state === 'not-yet' || x.state === 'close').map((x) => ({ key: x.key, label: x.label, state: x.state as MapGap['state'] }));
    // Failed gaps first, then close ones, each in the route's own order.
    gaps.sort((a, b) => (a.state === b.state ? 0 : a.state === 'not-yet' ? -1 : 1));
    // The denominator is every scoreable criterion, answered or not; only a truly unscoreable one is the authority's.
    const scoreable = c.rows.filter((x) => !x.judged);
    const answered = scoreable.filter((x) => x.state !== 'unscored');
    const tally: MapTally = {
      scoreable: scoreable.length,
      answered: answered.length,
      met: answered.filter((x) => x.state === 'met').length,
      unanswered: scoreable.length - answered.length,
      judged: c.rows.length - scoreable.length,
    };
    const capitalOpen = criteria.some(
      (k, i) => k.scoreable && c.rows[i]?.state === 'unscored' && [...(k.anyOf ?? []), ...(k.test ? [k.test] : [])].some((t) => CAPITAL_FIELDS.has(t.field)),
    );
    const enough = !capitalOpen && answered.length * 2 >= scoreable.length;
    const status: MapStatus =
      teamFails || gaps.some((g) => g.state === 'not-yet') ? 'notNow' : !enough ? 'partial' : gaps.length ? 'near' : 'fits';
    rows.push({ ...base, status, card: c, gaps, tally, ...(teamFails ? { team: { ...r.founders, founders: who.founders } } : {}) });
  }

  const famIdx = (x: MapRow) => {
    const i = families.indexOf(x.family);
    return i < 0 ? families.length : i;
  };
  const byCards = compareCards(families, null);
  rows.sort((a, b) => {
    const g = MAP_GROUPS.indexOf(a.status) - MAP_GROUPS.indexOf(b.status);
    if (g) return g;
    if (a.card && b.card) return byCards(a.card, b.card);
    // Rows without a card: the persona's families first, a Persian guide first, then the data's order.
    return famIdx(a) - famIdx(b) || (a.guide ? 0 : 1) - (b.guide ? 0 : 1);
  });

  const counts = Object.fromEntries(MAP_GROUPS.map((s) => [s, rows.filter((x) => x.status === s).length])) as Record<MapStatus, number>;
  return { rows, counts, families };
}

// ---------------------------------------------------------------------------
// The lever «اگر فقط یک کار بکنید», for the map
// ---------------------------------------------------------------------------
/** Filters a reader can move by work (not passport, family, degree history or offers). */
export const MAP_LEVERS: MapFilter[] = ['english', 'liquid', 'business'];

const RANK: Record<MapStatus, number> = { fits: 4, near: 3, partial: 2, notNow: 1, unchecked: 0, closed: -1, paused: -1 };

export type MapLever = {
  filter: MapFilter;
  from: string;
  to: string;
  /** Routes that reach «fits» with the change and were not there before. */
  opened: string[];
  /** Routes whose group or at least one condition moves up. */
  improved: string[];
  names: string[];
};

const STATE_RANK = { met: 2, close: 1, 'not-yet': 0, unscored: -1 } as const;

/**
 * Re-runs the map once per set lever moved one band up; the change that
 * opens, then improves, the most routes wins (ties: the order of
 * MAP_LEVERS). Unset, «no test yet» and top-band answers are not moved.
 */
export function findMapLever(f: MapFilters, routes: FinderRoute[], toUsd: ToUsd): MapLever | null {
  const before = new Map(runMap(f, routes, toUsd).rows.map((r) => [r.key, r]));
  let best: MapLever | null = null;
  for (const q of MAP_LEVERS) {
    const opts = OPTIONS[q].filter((o) => !(q === 'english' && o.id === 'none'));
    const i = opts.findIndex((o) => o.id === f.answers[q]);
    if (i < 0 || i === opts.length - 1) continue;
    const to = opts[i + 1].id;
    const after = runMap({ ...f, answers: { ...f.answers, [q]: to } }, routes, toUsd).rows;
    const opened: string[] = [];
    const improved: string[] = [];
    const names: string[] = [];
    for (const a of after) {
      const b = before.get(a.key);
      if (!b || !a.card) continue;
      const rowUp = b.card ? a.card.rows.some((x, k) => STATE_RANK[x.state] > STATE_RANK[b.card!.rows[k].state]) : a.card.rows.some((x) => x.state === 'met');
      if (!(RANK[a.status] > RANK[b.status] || rowUp)) continue;
      improved.push(a.key);
      names.push(a.name);
      if (a.status === 'fits' && b.status !== 'fits') opened.push(a.key);
    }
    if (!improved.length) continue;
    if (!best || opened.length > best.opened.length || (opened.length === best.opened.length && improved.length > best.improved.length)) {
      best = { filter: q, from: f.answers[q]!, to, opened, improved, names };
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Form fields (the lead action) and the share hash
// ---------------------------------------------------------------------------
/** The filters as form fields for the lead action (`m_<filter>`, `m_persona`). */
export function mapFormFields(f: MapFilters): [string, string][] {
  const out: [string, string][] = [['finder', 'map']];
  if (f.persona) out.push(['m_persona', f.persona]);
  for (const q of MAP_FILTERS) if (isSet(f.answers[q])) out.push([`m_${q}`, f.answers[q]!]);
  return out;
}

/** Untrusted form fields (or a hash) back into filters; unknown values are dropped. */
export function parseMapFilters(get: (k: string) => string): MapFilters {
  const persona = PERSONAS.find((p) => p === get('m_persona'));
  const answers: MapFilters['answers'] = {};
  for (const q of MAP_FILTERS) {
    const v = get(`m_${q}`);
    if (OPTIONS[q].some((o) => o.id === v)) answers[q] = v;
  }
  return { ...(persona ? { persona } : {}), answers };
}

/** The filters as a URL hash (shareable; never a crawlable URL). */
export function mapHash(f: MapFilters): string {
  const q = new URLSearchParams(mapFormFields(f).filter(([k]) => k !== 'finder'));
  const s = q.toString();
  return s ? `#${s}` : '';
}

export function filtersFromHash(hash: string): MapFilters {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  return parseMapFilters((k) => (q.get(k) ?? '').slice(0, 20));
}

/** How many filters are set (persona included). */
export const setCount = (f: MapFilters): number => (f.persona ? 1 : 0) + MAP_FILTERS.filter((q) => isSet(f.answers[q])).length;
