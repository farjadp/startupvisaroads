// ============================================================================
// lib/fa/route-finder.ts
// The /fa/which-path route finder (website v2, template 07), rebuilt on the
// app's matching engine (lib/routes-v2/match.ts) on 14 Dec 2026. Pure: no
// React, no storage, no network. The client gets a slim copy of the route
// data from the server (finderData) so the full route files never ship to
// the browser; the lead action recomputes the same result on the server.
//
// Three stages:
//   1. «امروز بیشتر کدامید؟» → a persona. It picks the route families and
//      which stage-2 questions appear.
//   2. 5–8 checkable facts, each mapped to lib/routes-v2 ProfileField values
//      the same way the app's toProfile does (bands stay ranges, so a
//      threshold inside a band reads "close", never "met"). Every question
//      can be skipped; a skipped field is left out of the profile, so the
//      engine counts it as unscored, never as zero.
//   3. One priority (speed / lowest official fee / European passport). It
//      only breaks ties between routes the engine already ranks equal; it
//      never changes a %, a state or which routes are open.
//
// Trust rules (the app's, unchanged): a % is "match with the published
// criteria, not a chance of approval", always with its coverage; a thin route
// shows met-of-checkable instead of a %; paused, closed and passport-blocked
// routes get no %, no rank, only their reason.
//
// What this file adds to the engine, and why each is computed, not guessed:
//   - household means: a route's liquid-money test is scaled by the ratio its
//     own published funds lines give for the household (Canada's size table,
//     or applicant + spouse + per-child lines in one currency and basis), the
//     same lines and multipliers the app's Funds tool uses
//     (mobile/src/engine/household.ts). No lines → the single-person figure,
//     and the card says so.
//   - EU/EEA passport: routes of EU/EEA countries are listed as "not needed"
//     (free movement), not ranked.
//   - the lever «اگر فقط یک کار بکنید»: the engine is re-run with each
//     improvable answer moved one band up; the change that opens or improves
//     the most routes wins.
// ============================================================================
import { match, type MatchResult, type Profile, type ToUsd } from '@/lib/routes-v2/match';
import type { Criterion, L10n, RouteV2, Test, V2Country, V2Currency, V2Family } from '@/lib/routes-v2/types';
import type { FundLine } from '@/lib/routes-v2/extras-types';

// ---------------------------------------------------------------------------
// Stage 1: who the reader is today
// ---------------------------------------------------------------------------
export const PERSONAS = ['founder', 'professional', 'researcher', 'student', 'investor'] as const;
export type Persona = (typeof PERSONAS)[number];

/** The route families each persona is matched against, first = preferred on ties. */
export const PERSONA_FAMILIES: Record<Persona, V2Family[]> = {
  founder: ['startup', 'entrepreneur'],
  professional: ['express', 'talent'],
  researcher: ['talent', 'express'],
  student: ['study'],
  investor: ['entrepreneur', 'startup'],
};

// ---------------------------------------------------------------------------
// Stage 2: checkable facts
// ---------------------------------------------------------------------------
export type QuestionId =
  | 'citizenship'
  | 'household'
  | 'english'
  | 'age'
  | 'degree'
  | 'work'
  | 'jobOffer'
  | 'business'
  | 'team'
  | 'liquid'
  | 'investment'
  | 'netWorth'
  | 'signals'
  | 'admission';

/** Which stage-2 questions each persona sees, in order. */
export const QUESTIONS_FOR: Record<Persona, QuestionId[]> = {
  founder: ['citizenship', 'household', 'english', 'business', 'team', 'liquid', 'investment'],
  professional: ['citizenship', 'household', 'english', 'age', 'degree', 'work', 'jobOffer', 'liquid'],
  researcher: ['citizenship', 'english', 'degree', 'signals', 'age', 'work', 'jobOffer'],
  student: ['citizenship', 'household', 'english', 'admission', 'liquid'],
  investor: ['citizenship', 'household', 'english', 'netWorth', 'investment', 'work', 'age'],
};

export type Who = { spouse: boolean; children: number; founders: number };
const SOLO: Who = { spouse: false, children: 0, founders: 1 };

type Opt = { id: string; profile?: Profile; who?: Partial<Who> };

const k = (n: number) => n * 1000;
/** USD band edges, the app's (mobile/src/content/assessment.ts MONEY_EDGES); the top two bands merged. */
const MONEY: [number, number][] = [
  [0, k(10)],
  [k(10), k(30)],
  [k(30), k(75)],
  [k(75), k(150)],
  [k(150), k(300)],
  [k(300), k(750)],
  [k(750), Infinity],
];
const NET_WORTH: [number, number][] = [
  [0, k(75)],
  [k(75), k(150)],
  [k(150), k(300)],
  [k(300), k(600)],
  [k(600), k(1000)],
  [k(1000), Infinity],
];
const moneyOpts = (field: 'liquid' | 'investment' | 'netWorth', bands: [number, number][]): Opt[] =>
  bands.map((b, i) => ({ id: `b${i}`, profile: { [field]: b } }));

/**
 * Option ids and what each one puts into the profile. Labels live in
 * content/fa/which-path.ts (finder.questions), keyed by these ids.
 *
 * English: the reader gives their LOWEST IELTS skill band. IRCC's IELTS
 * General → CLB tables differ by skill (reading is the most lenient), so a
 * lowest band maps to the CLB range it can mean: 6 → CLB 7; 6.5 → 7–8 (a
 * listening 6.5 is still CLB 7); 7+ → 7–10. "No test yet" is unscored.
 */
export const OPTIONS: Record<QuestionId, Opt[]> = {
  citizenship: [
    { id: 'ir', profile: { citizenship: 'IR' } },
    { id: 'eu', profile: { citizenship: 'EU' } },
    { id: 'other', profile: { citizenship: 'other' } },
  ],
  household: [
    { id: 'solo', who: {} },
    { id: 'spouse', who: { spouse: true } },
    { id: 'spouse1', who: { spouse: true, children: 1 } },
    { id: 'spouse2', who: { spouse: true, children: 2 } },
    { id: 'spouse3', who: { spouse: true, children: 3 } },
    { id: 'parent1', who: { children: 1 } },
    { id: 'parent2', who: { children: 2 } },
  ],
  english: [
    { id: 'u5', profile: { englishClb: [0, 4] } },
    { id: 'i5', profile: { englishClb: [5, 5] } },
    { id: 'i55', profile: { englishClb: [6, 6] } },
    { id: 'i6', profile: { englishClb: [7, 7] } },
    { id: 'i65', profile: { englishClb: [7, 8] } },
    { id: 'i7', profile: { englishClb: [7, 10] } },
    { id: 'none', profile: {} },
  ],
  // The app's AGE_BANDS.
  age: [
    { id: 'u25', profile: { age: [18, 24] } },
    { id: 'a25', profile: { age: [25, 29] } },
    { id: 'a30', profile: { age: [30, 34] } },
    { id: 'a35', profile: { age: [35, 39] } },
    { id: 'a40', profile: { age: [40, 44] } },
    { id: 'a45', profile: { age: [45, 49] } },
    { id: 'a50', profile: { age: [50, 80] } },
  ],
  degree: ['none', 'secondary', 'bachelor', 'master', 'phd'].map((d) => ({ id: d, profile: { degree: d } })),
  // The app's WORK_BANDS.
  work: [
    { id: 'w0', profile: { workYears: [0, 0] } },
    { id: 'w1', profile: { workYears: [1, 2] } },
    { id: 'w3', profile: { workYears: [3, 4] } },
    { id: 'w5', profile: { workYears: [5, 9] } },
    { id: 'w10', profile: { workYears: [10, 50] } },
  ],
  jobOffer: [
    { id: 'yes', profile: { jobOffer: true } },
    { id: 'no', profile: { jobOffer: false } },
  ],
  admission: [
    { id: 'yes', profile: { admission: true } },
    { id: 'no', profile: { admission: false } },
  ],
  // Revenue is last-12-month business revenue in USD; before paying customers it is 0 (as the app's toProfile).
  business: [
    { id: 'idea', profile: { businessStage: 'idea', revenue: 0 } },
    { id: 'mvp', profile: { businessStage: 'mvp', revenue: 0 } },
    { id: 'r0', profile: { businessStage: 'revenue', revenue: [0, k(50)] } },
    { id: 'r50', profile: { businessStage: 'revenue', revenue: [k(50), k(300)] } },
    { id: 'r300', profile: { businessStage: 'established', revenue: [k(300), k(1000)] } },
    { id: 'r1m', profile: { businessStage: 'established', revenue: [k(1000), Infinity] } },
  ],
  team: [
    { id: 'solo', who: { founders: 1 }, profile: { founders: 1 } },
    { id: 'two', who: { founders: 2 }, profile: { founders: 2 } },
    { id: 'three', who: { founders: 3 }, profile: { founders: 3 } },
  ],
  liquid: moneyOpts('liquid', MONEY),
  investment: moneyOpts('investment', MONEY),
  netWorth: moneyOpts('netWorth', NET_WORTH),
  // Count of: publications, citations, patents, awards, press, judging, high salary, selective memberships.
  signals: [
    { id: 's0', profile: { talentSignals: [0, 0] } },
    { id: 's1', profile: { talentSignals: [1, 2] } },
    { id: 's3', profile: { talentSignals: [3, 4] } },
    { id: 's5', profile: { talentSignals: [5, 8] } },
  ],
};

/** The answer that means "skipped": the field stays out of the profile. */
export const SKIP = 'skip';

// ---------------------------------------------------------------------------
// Stage 3: priority (ordering only)
// ---------------------------------------------------------------------------
/**
 * «بازار بزرگ» from the brief is not offered: no route or country file holds
 * a market-size figure, and the order may not be guessed.
 */
export const PRIORITIES = ['speed', 'cost', 'euPassport'] as const;
export type Priority = (typeof PRIORITIES)[number];

export type FinderAnswers = {
  persona?: Persona;
  answers: Partial<Record<QuestionId, string>>;
  priority?: Priority | typeof SKIP;
};

// ---------------------------------------------------------------------------
// Data the finder needs per route (built on the server, sent to the client)
// ---------------------------------------------------------------------------
export type FinderCriterion = Pick<Criterion, 'key' | 'weight' | 'scoreable' | 'test' | 'anyOf' | 'alternatives' | 'openEnded' | 'closeAt'> & { label: string };

export type FinderRoute = {
  key: string;
  country: V2Country;
  family: V2Family;
  status: RouteV2['status'];
  name: string;
  /** The route's one decisive fact, Persian (shown for paused / closed routes). */
  fact: string;
  criteria: FinderCriterion[];
  blocked?: { codes: string[]; reason: string };
  /** Funds lines kept in the account ("to show"), for the household ratio. */
  funds: Pick<FundLine, 'per' | 'amount' | 'currency' | 'basis' | 'householdSize' | 'openEnded' | 'table'>[];
  /** Team size the programme allows (extras). */
  founders?: { min?: number; max?: number };
  /** First listed official fee (priority "cost"). */
  fee?: { amount: number; currency: V2Currency };
  prAfterYears?: number;
  citizenshipAfterYears?: number;
  /** Persian guide on this site, locale-agnostic (no /fa). */
  guide?: string;
  /** The deciding authority, Persian (falls back to English). */
  agency: string;
  /** The route's first official source, for routes without a Persian guide. */
  source?: string;
};

/** Route key → existing Persian guide (lib/fa/paths.ts FA_PATHS). No entry, no link. */
export const GUIDE_FOR: Record<string, string> = {
  'ca-start-up-visa': '/canada-startup-visa',
  'ca-pnp-nova-scotia': '/pnp/nova-scotia',
  'ca-pnp-new-brunswick': '/pnp/new-brunswick',
  'ca-pnp-alberta': '/pnp/alberta',
  'ca-pnp-manitoba': '/pnp/manitoba',
  'ca-pnp-pei': '/pnp/pei',
  'us-eb2-niw': '/usa-eb2-niw',
  'us-eb1a': '/usa/o-1a-eb-1a-niw',
  'us-o1a': '/usa/o-1a',
  'us-international-entrepreneur-rule': '/usa',
  'dk-startup': '/europe/denmark',
  'fi-startup': '/europe/finland',
  'ee-startup': '/europe/estonia',
  'nl-startup': '/europe/netherlands',
  'it-startup': '/europe/italy',
  'tr-tech-visa': '/turkey-tech-visa',
  'il-innovation-visa': '/israel',
  'au-niv': '/australia',
  'es-entrepreneur': '/europe/spain',
  'bg-startup-visa': '/europe/bulgaria',
};

/** EU and EEA countries in the route data: an EU passport needs none of their permits. */
export const EU_EEA: ReadonlySet<V2Country> = new Set<V2Country>(['AT', 'BG', 'DK', 'EE', 'ES', 'FI', 'IE', 'IT', 'NL', 'SE', 'NO']);

type ExtrasLike = { funds?: FundLine[]; founders?: { min?: number; max?: number }; timeline?: { prAfterYears?: number; citizenshipAfterYears?: number } };

const faOf = (l: L10n) => l.fa ?? l.en;

/** The slim, serialisable copy of a route the finder works on. */
export function toFinderRoute(r: RouteV2, extras?: ExtrasLike): FinderRoute {
  const out: FinderRoute = {
    key: r.key,
    country: r.country,
    family: r.family,
    status: r.status,
    name: faOf(r.name),
    fact: faOf(r.fact),
    agency: faOf(r.agency),
    criteria: r.criteria.map((c) => {
      const fc: FinderCriterion = { key: c.key, label: faOf(c.label), weight: c.weight, scoreable: c.scoreable };
      if (c.test) fc.test = c.test;
      if (c.anyOf) fc.anyOf = c.anyOf;
      if (c.alternatives) fc.alternatives = c.alternatives;
      if (c.openEnded) fc.openEnded = c.openEnded;
      if (c.closeAt !== undefined) fc.closeAt = c.closeAt;
      return fc;
    }),
    funds: (extras?.funds ?? [])
      .filter((f) => f.kind === 'show')
      .map((f) => {
        const line: FinderRoute['funds'][number] = { per: f.per, amount: f.amount, currency: f.currency, basis: f.basis };
        if (f.householdSize != null) line.householdSize = f.householdSize;
        if (f.openEnded) line.openEnded = f.openEnded;
        if (f.table) line.table = f.table;
        return line;
      }),
  };
  if (r.blockedCitizenships) out.blocked = { codes: r.blockedCitizenships.codes, reason: faOf(r.blockedCitizenships.reason) };
  if (extras?.founders) out.founders = extras.founders;
  if (r.fees?.[0]) out.fee = { amount: r.fees[0].amount, currency: r.fees[0].currency };
  if (extras?.timeline?.prAfterYears !== undefined) out.prAfterYears = extras.timeline.prAfterYears;
  if (extras?.timeline?.citizenshipAfterYears !== undefined) out.citizenshipAfterYears = extras.timeline.citizenshipAfterYears;
  if (GUIDE_FOR[r.key]) out.guide = GUIDE_FOR[r.key];
  if (r.sources[0]) out.source = r.sources[0].url;
  return out;
}

/** The finder route back in the engine's shape (fields the engine never reads are empty). */
export function engineRoute(f: FinderRoute, criteria: FinderCriterion[] = f.criteria): RouteV2 {
  return {
    key: f.key,
    country: f.country,
    family: f.family,
    name: { en: f.name, fa: f.name },
    agency: { en: '' },
    status: f.status,
    fact: { en: f.fact, fa: f.fact },
    criteria: criteria.map((c) => ({ ...c, label: { en: c.label, fa: c.label } })),
    money: [],
    pr: { en: '' },
    sources: [],
    verified: true,
    ...(f.blocked ? { blockedCitizenships: { codes: f.blocked.codes, reason: { en: f.blocked.reason, fa: f.blocked.reason } } } : {}),
  };
}

/**
 * The set the finder can rank: open or limited routes (with or without a
 * Persian guide). The h1's country count and the stats line under it both
 * come from here, so the page's numbers agree.
 */
export function finderStats(routes: FinderRoute[]): { countries: number; routes: number; open: number } {
  const live = routes.filter((r) => r.status === 'open' || r.status === 'limited');
  return { countries: new Set(live.map((r) => r.country)).size, routes: routes.length, open: live.length };
}

/** @deprecated name kept for callers: the countries the finder can rank (finderStats().countries). */
export const recommendableCountries = (routes: FinderRoute[]): number => finderStats(routes).countries;

// ---------------------------------------------------------------------------
// Answers → profile
// ---------------------------------------------------------------------------
export function optionOf(q: QuestionId, id: string | undefined): Opt | undefined {
  if (!id || id === SKIP) return undefined;
  return OPTIONS[q].find((o) => o.id === id);
}

/** The engine's profile and the household. Only the persona's own questions count; skipped ones stay out. */
export function toProfile(a: FinderAnswers): { profile: Profile; who: Who } {
  const profile: Profile = {};
  const who: Who = { ...SOLO };
  const asked = a.persona ? QUESTIONS_FOR[a.persona] : [];
  for (const q of asked) {
    const o = optionOf(q, a.answers[q]);
    if (!o) continue;
    Object.assign(profile, o.profile);
    Object.assign(who, o.who);
  }
  return { profile, who };
}

// ---------------------------------------------------------------------------
// Household means
// ---------------------------------------------------------------------------
type Fund = FinderRoute['funds'][number];
const APPLICANT: Fund['per'][] = ['person', 'founder'];

/**
 * How many times the single-applicant figure a household needs, from the
 * route's own lines; null when the lines cannot say (then the published
 * single-person figure is used, and the card says so). The reader's own
 * money is for their own household, so per-founder lines count once.
 */
export function householdFactor(funds: Fund[], who: Who): number | null {
  const size = 1 + (who.spouse ? 1 : 0) + who.children;
  const rows = funds.filter((f) => f.householdSize != null);
  if (rows.length) {
    // One size table of money to show (Canada's settlement funds); more than one cannot be read as one figure.
    if (new Set(rows.map((f) => f.table ?? '')).size !== 1) return null;
    const table = rows;
    const one = table.find((f) => f.householdSize === 1);
    const row = table.find((f) => f.householdSize === size) ?? table.find((f) => f.openEnded && size >= (f.householdSize ?? Infinity));
    return one && row ? row.amount / one.amount : null;
  }
  const plain = funds.filter((f) => f.householdSize == null);
  const lead = plain.find((f) => APPLICANT.includes(f.per));
  if (!lead) return null;
  const same = plain.filter((f) => f.currency === lead.currency && f.basis === lead.basis);
  if (same.filter((f) => APPLICANT.includes(f.per)).length !== 1) return null;
  const spouse = same.filter((f) => f.per === 'spouse');
  const child = same.filter((f) => f.per === 'child');
  const children = same.filter((f) => f.per === 'children');
  if (size === 1) return 1;
  if (!spouse.length && !child.length && !children.length) return null;
  if ((who.spouse && !spouse.length) || (who.children > 0 && !child.length && !children.length)) return null;
  const sum =
    lead.amount +
    (who.spouse ? spouse.reduce((s, f) => s + f.amount, 0) : 0) +
    child.reduce((s, f) => s + f.amount * who.children, 0) +
    (who.children > 0 ? children.reduce((s, f) => s + f.amount, 0) : 0);
  return sum / lead.amount;
}

const scaleTest = (t: Test, factor: number): Test => (t.field === 'liquid' && (t.op === 'gte' || t.op === 'lte') ? { ...t, value: t.value * factor } : t);

/** Liquid-money tests scaled for the household; `means` says how the figure was read. */
export function forHousehold(f: FinderRoute, who: Who): { criteria: FinderCriterion[]; means: Means } {
  const hasLiquid = f.criteria.some((c) => c.test?.field === 'liquid' || c.anyOf?.some((t) => t.field === 'liquid'));
  const size = 1 + (who.spouse ? 1 : 0) + who.children;
  if (!hasLiquid || size === 1) return { criteria: f.criteria, means: hasLiquid ? 'single' : 'none' };
  const factor = householdFactor(f.funds, who);
  if (factor === null || factor === 1) return { criteria: f.criteria, means: 'single-only' };
  return {
    criteria: f.criteria.map((c) => ({
      ...c,
      ...(c.test ? { test: scaleTest(c.test, factor) } : {}),
      ...(c.anyOf ? { anyOf: c.anyOf.map((t) => scaleTest(t, factor)) } : {}),
      ...(c.alternatives ? { alternatives: c.alternatives.map((g) => g.map((t) => scaleTest(t, factor))) } : {}),
    })),
    means: 'household',
  };
}

/**
 * none = the route has no liquid-money test; single = a one-person household;
 * household = the test was scaled from the route's own family lines;
 * single-only = a family, but the route publishes only a one-person figure.
 */
export type Means = 'none' | 'single' | 'household' | 'single-only';

// ---------------------------------------------------------------------------
// The run
// ---------------------------------------------------------------------------
/**
 * One criterion as the reader sees it. `judged` = the authority decides it
 * (not checkable from any answer); an unscored row that is not judged is a
 * question the reader skipped or the finder does not ask.
 */
export type CriterionRow = { key: string; label: string; state: MatchResult['results'][number]['state']; weight: number; judged: boolean };

export type RouteCard = {
  key: string;
  name: string;
  country: V2Country;
  family: V2Family;
  guide?: string;
  /** Official source, shown when there is no Persian guide. */
  source?: string;
  agency: string;
  match: MatchResult;
  /** % with coverage, or (thin) met-of-checkable with the unchecked count. Thin routes never show a %. */
  display: { kind: 'pct'; pct: number; scored: number; of: number } | { kind: 'thin'; met: number; checkable: number; unchecked: number };
  /** The checkable conditions ("hard gates"): how many are met, how many are not yet. */
  gates: { met: number; failed: number; checked: number };
  rows: CriterionRow[];
  means: Means;
  /** The programme's team size against the reader's answer (extras.founders), when both are known. */
  team?: { min?: number; max?: number; founders: number; fits: boolean };
};

/**
 * Listed, never ranked. paused / closed: the route's own fact. blocked: the
 * route's passport reason. not-needed: an EU/EEA passport. team: the
 * programme's own team-size rule (extras.founders) against the founder's answer.
 */
export type ClosedCard = {
  key: string;
  name: string;
  country: V2Country;
  guide?: string;
  why: 'paused' | 'closed' | 'blocked' | 'not-needed' | 'team';
  reason: string;
  team?: { min?: number; max?: number; founders: number };
};

export type FinderResult = {
  top: RouteCard[];
  /** Every runnable route in the persona's families, ranked (top = the first three). */
  ranked: RouteCard[];
  /** Routes of other families that fit without a failed condition, best first (at most three): «مسیرهای دیگری که به شما نزدیک‌اند». */
  others: RouteCard[];
  /** Closed routes of the persona's families. */
  closed: ClosedCard[];
  /**
   * Researcher only: every route in the data that scores publications and
   * similar signals is closed to this passport (names), so the signals
   * answer changed nothing. Empty when that is not the case.
   */
  signalsClosed: string[];
};

export function card(f: FinderRoute, m: MatchResult, criteria: FinderCriterion[], means: Means, who: Who, teamAsked: boolean): RouteCard {
  const met = m.results.filter((r) => r.state === 'met').length;
  const failed = m.results.filter((r) => r.state === 'not-yet').length;
  const out: RouteCard = {
    key: f.key,
    name: f.name,
    country: f.country,
    family: f.family,
    guide: f.guide,
    source: f.source,
    agency: f.agency,
    match: m,
    display: m.thin
      ? { kind: 'thin', met, checkable: m.coverage.scored, unchecked: m.coverage.of - m.coverage.scored }
      : { kind: 'pct', pct: m.pct ?? 0, scored: m.coverage.scored, of: m.coverage.of },
    gates: { met, failed, checked: m.coverage.scored },
    rows: m.results.map((r, i) => ({ key: r.key, label: criteria[i].label, state: r.state, weight: r.weight, judged: !criteria[i].scoreable })),
    means,
  };
  if (teamAsked && f.founders) {
    const { min, max } = f.founders;
    out.team = { min, max, founders: who.founders, fits: (min === undefined || who.founders >= min) && (max === undefined || who.founders <= max) };
  }
  return out;
}

/** The priority's sort key for a route (lower first); Infinity = unknown, last. */
export function priorityKey(f: FinderRoute, p: Priority, toUsd: ToUsd): number {
  switch (p) {
    case 'speed':
      return f.prAfterYears ?? Infinity;
    case 'cost':
      return f.fee ? toUsd(f.fee.amount, f.fee.currency) : Infinity;
    case 'euPassport':
      return (EU_EEA.has(f.country) ? 0 : 1000) + (f.citizenshipAfterYears ?? 100);
  }
}

/**
 * The order (Farjad's brief, 14 Dec 2026), each key only breaking ties of the one before:
 *   1. the persona's families, in PERSONA_FAMILIES order (founder: startup, then entrepreneur);
 *   2. no checked condition failed («هنوز نه») before any that has one;
 *   3. more checked conditions met;
 *   4. a Persian guide on this site before none;
 *   5. fuller coverage (weight that could be checked, of the route's whole weight);
 *   6. the higher % (thin routes count as 0: they never show one);
 *   7. the reader's priority (stage 3).
 */
export function compareCards(families: V2Family[], priority: ((c: RouteCard) => number) | null) {
  const fam = (c: RouteCard) => {
    const i = families.indexOf(c.family);
    return i < 0 ? families.length : i;
  };
  const cov = (c: RouteCard) => (c.match.weight.of ? c.match.weight.scored / c.match.weight.of : 0);
  return (x: RouteCard, y: RouteCard): number =>
    fam(x) - fam(y) ||
    (x.gates.failed > 0 ? 1 : 0) - (y.gates.failed > 0 ? 1 : 0) ||
    y.gates.met - x.gates.met ||
    (x.guide ? 0 : 1) - (y.guide ? 0 : 1) ||
    cov(y) - cov(x) ||
    (y.display.kind === 'pct' ? y.display.pct : 0) - (x.display.kind === 'pct' ? x.display.pct : 0) ||
    (priority ? priority(x) - priority(y) : 0);
}

/**
 * Families worth showing after the persona's own («مسیرهای دیگری که به شما
 * نزدیک‌اند»). Only families the persona's answers can actually speak to: a
 * professional never answered a business question, so business routes would
 * rest on nothing but a passport and a language score.
 */
export const OTHER_FAMILIES: Record<Persona, V2Family[]> = {
  founder: ['express', 'talent'],
  investor: ['express', 'talent'],
  professional: [],
  researcher: [],
  student: [],
};

const usesSignals = (f: FinderRoute) => f.criteria.some((c) => c.test?.field === 'talentSignals' || c.anyOf?.some((t) => t.field === 'talentSignals'));

/**
 * The whole result for a set of answers. `toUsd` is the shared FX helper
 * (lib/fx.ts toUsdExact, ECB rates of FX.date) in the page and the action.
 */
export function runFinder(a: FinderAnswers, routes: FinderRoute[], toUsd: ToUsd): FinderResult {
  if (!a.persona) return { top: [], ranked: [], others: [], closed: [], signalsClosed: [] };
  const families = PERSONA_FAMILIES[a.persona];
  const { profile, who } = toProfile(a);
  const teamAsked = QUESTIONS_FOR[a.persona].includes('team') && optionOf('team', a.answers.team) !== undefined;
  const euCitizen = profile.citizenship === 'EU';
  const passport = typeof profile.citizenship === 'string' ? profile.citizenship : undefined;

  const closed: ClosedCard[] = [];
  const live: { f: FinderRoute; criteria: FinderCriterion[]; means: Means }[] = [];
  for (const f of routes) {
    const mine = families.includes(f.family);
    const shut = (c: ClosedCard) => {
      if (mine) closed.push(c);
    };
    if (f.status === 'paused' || f.status === 'closed') {
      shut({ key: f.key, name: f.name, country: f.country, guide: f.guide, why: f.status, reason: f.fact });
      continue;
    }
    if (euCitizen && EU_EEA.has(f.country)) {
      shut({ key: f.key, name: f.name, country: f.country, guide: f.guide, why: 'not-needed', reason: '' });
      continue;
    }
    if (passport && f.blocked?.codes.includes(passport)) {
      shut({ key: f.key, name: f.name, country: f.country, guide: f.guide, why: 'blocked', reason: f.blocked.reason });
      continue;
    }
    if (teamAsked && f.founders && ((f.founders.min !== undefined && who.founders < f.founders.min) || (f.founders.max !== undefined && who.founders > f.founders.max))) {
      shut({ key: f.key, name: f.name, country: f.country, guide: f.guide, why: 'team', reason: '', team: { ...f.founders, founders: who.founders } });
      continue;
    }
    live.push({ f, ...forHousehold(f, who) });
  }

  const byKey = new Map(live.map((l) => [l.f.key, l]));
  // Only routes with at least one condition the answers could check (the engine gives the others no %).
  const cards = live
    .map((l) => ({ l, m: match(engineRoute(l.f, l.criteria), profile, toUsd) }))
    .filter(({ m }) => m.runnable && m.pct !== null)
    .map(({ l, m }) => card(l.f, m, l.criteria, l.means, who, teamAsked));

  const p = a.priority && a.priority !== SKIP ? a.priority : null;
  const prio = p ? (c: RouteCard) => priorityKey(byKey.get(c.key)!.f, p, toUsd) : null;
  const sorted = cards.slice().sort(compareCards(families, prio));
  const ranked = sorted.filter((c) => families.includes(c.family));
  const others = sorted.filter((c) => OTHER_FAMILIES[a.persona!].includes(c.family) && c.gates.failed === 0 && c.gates.met > 0).slice(0, 3);

  let signalsClosed: string[] = [];
  if (a.persona === 'researcher' && passport) {
    const signal = routes.filter(usesSignals);
    if (signal.length && signal.every((f) => f.blocked?.codes.includes(passport) || f.status === 'paused' || f.status === 'closed')) signalsClosed = signal.map((f) => f.name);
  }

  return { top: ranked.slice(0, 3), ranked, others, closed, signalsClosed };
}

/** A route that cannot run at all for this profile (no %), for tests and the action. */
export const matchOne = (f: FinderRoute, p: Profile, toUsd: ToUsd): MatchResult => match(engineRoute(f), p, toUsd);

// ---------------------------------------------------------------------------
// The lever «اگر فقط یک کار بکنید»
// ---------------------------------------------------------------------------
/** Answers a reader can change by work (not age, passport or family). */
export const LEVERS: QuestionId[] = ['english', 'liquid', 'investment', 'business'];

export type Lever = {
  question: QuestionId;
  from: string;
  to: string;
  /** Routes where no checked condition is left "not yet" after the change, but was before. */
  opened: string[];
  /** Routes where at least one condition moves up (not yet → close → met). */
  improved: string[];
  /** Route key → % (or met count when thin) before and after. */
  changes: { key: string; name: string; before: RouteCard['display'] | null; after: RouteCard['display'] }[];
};

const STATE_RANK = { met: 2, close: 1, 'not-yet': 0, unscored: -1 } as const;

const notYet = (c: RouteCard) => c.rows.some((r) => r.state === 'not-yet');

/**
 * Re-runs the engine once per improvable answer moved one band up and
 * returns the single change that opens, then improves, the most routes
 * (ties: the larger total gain in %, then the order of LEVERS). Skipped,
 * "no test yet" and top-band answers are not moved. Null when nothing moves.
 */
export function findLever(a: FinderAnswers, routes: FinderRoute[], toUsd: ToUsd): Lever | null {
  if (!a.persona) return null;
  const base = runFinder({ ...a, priority: undefined }, routes, toUsd).ranked;
  const baseBy = new Map(base.map((c) => [c.key, c]));
  let best: (Lever & { gain: number }) | null = null;
  for (const q of LEVERS) {
    if (!QUESTIONS_FOR[a.persona].includes(q)) continue;
    const opts = OPTIONS[q].filter((o) => !(q === 'english' && o.id === 'none'));
    const i = opts.findIndex((o) => o.id === a.answers[q]);
    if (i < 0 || i === opts.length - 1) continue;
    const to = opts[i + 1].id;
    const after = runFinder({ ...a, priority: undefined, answers: { ...a.answers, [q]: to } }, routes, toUsd).ranked;
    const opened: string[] = [];
    const improved: string[] = [];
    const changes: Lever['changes'] = [];
    let gain = 0;
    for (const c of after) {
      const b = baseBy.get(c.key);
      // A route with nothing checkable before (no %, not ranked) that now has a met condition, e.g. the UAE
      // entrepreneur route once revenue clears its bar: that is a route the change opens.
      const up = b ? c.rows.some((r, idx) => STATE_RANK[r.state] > STATE_RANK[b.rows[idx].state]) : c.rows.some((r) => r.state === 'met');
      if (!up) continue;
      improved.push(c.key);
      if ((b ? notYet(b) : true) && !notYet(c)) opened.push(c.key);
      changes.push({ key: c.key, name: c.name, before: b ? b.display : null, after: c.display });
      gain += (c.match.pct ?? 0) - (b?.match.pct ?? 0);
    }
    if (!improved.length) continue;
    const better =
      !best ||
      opened.length > best.opened.length ||
      (opened.length === best.opened.length && improved.length > best.improved.length) ||
      (opened.length === best.opened.length && improved.length === best.improved.length && gain > best.gain);
    if (better) best = { question: q, from: a.answers[q]!, to, opened, improved, changes, gain };
  }
  if (!best) return null;
  const { gain: _gain, ...lever } = best;
  void _gain;
  return lever;
}

// ---------------------------------------------------------------------------
// Booking link (template 08, /book-meeting)
// ---------------------------------------------------------------------------
/** Country → /book-meeting destination key (lib/booking/schema.ts ROUTE_KEYS on feat/silk-road-booking). */
const BOOKING_ROUTE: Partial<Record<V2Country, string>> = {
  CA: 'canada',
  US: 'usa',
  DK: 'denmark',
  FI: 'finland',
  EE: 'estonia',
  NL: 'netherlands',
  IT: 'italy',
  TR: 'turkey',
  IL: 'israel',
  AU: 'australia',
  ES: 'spain',
  BG: 'bulgaria',
};

/**
 * The booking link the finder's result offers, built from the answers the
 * reader already gave. Contract for the booking page (feat/silk-road-booking,
 * lib/booking/flow.ts prefillFromQuery), so the merge can drop the old
 * PathId-based bookingHrefFromQuiz:
 *   - `route` = the booking destination key of the top route's country
 *     (BOOKING_ROUTE; countries the booking page does not list are left
 *     out, as is "no route": the page then opens on its first step);
 *   - `stage` = a booking StageKey: the founder's business answer
 *     (idea / mvp → same; paying customers → revenue), or `investor` for
 *     the investor persona; other personas send no stage;
 *   - no `horizon`: the finder no longer asks it.
 * Persian-site path without /fa (pass through the locale link helper).
 *   bookingHrefFromFinder({ persona: 'founder', answers: { business: 'r0' } }, 'FI')
 *   → '/book-meeting?route=finland&stage=revenue'
 */
export function bookingHrefFromFinder(a: FinderAnswers, topCountry?: V2Country): string {
  const q = new URLSearchParams();
  const route = topCountry ? BOOKING_ROUTE[topCountry] : undefined;
  if (route) q.set('route', route);
  let stage: string | undefined;
  if (a.persona === 'investor') stage = 'investor';
  else if (a.persona === 'founder') {
    const b = a.answers.business;
    stage = b === 'idea' || b === 'mvp' ? b : b && b !== SKIP && OPTIONS.business.some((o) => o.id === b) ? 'revenue' : undefined;
  }
  if (stage) q.set('stage', stage);
  const s = q.toString();
  return `/book-meeting${s ? `?${s}` : ''}`;
}

// ---------------------------------------------------------------------------
// Flow helpers (the client state machine reads these)
// ---------------------------------------------------------------------------
/** Every step of the flow for a persona: stage 1, the stage-2 questions, then the priority. */
export type StepId = 'persona' | QuestionId | 'priority';

export function stepsFor(persona?: Persona): StepId[] {
  return persona ? ['persona', ...QUESTIONS_FOR[persona], 'priority'] : ['persona'];
}

/** Parse untrusted form fields (the lead action) into answers; unknown values are dropped. */
export function parseFinderForm(get: (k: string) => string): FinderAnswers {
  const persona = PERSONAS.find((p) => p === get('persona'));
  const answers: FinderAnswers['answers'] = {};
  if (persona) {
    for (const q of QUESTIONS_FOR[persona]) {
      const v = get(`fq_${q}`);
      if (v === SKIP || OPTIONS[q].some((o) => o.id === v)) answers[q] = v;
    }
  }
  const pr = get('priority');
  const priority = pr === SKIP ? SKIP : PRIORITIES.find((p) => p === pr);
  return { persona, answers, ...(priority ? { priority } : {}) };
}

/** Closed routes that share a reason become one entry (the US travel-ban reason covers four routes). */
export function groupClosed(closed: ClosedCard[], reasonOf: (c: ClosedCard) => string): { why: ClosedCard['why']; reason: string; routes: ClosedCard[] }[] {
  const out: { why: ClosedCard['why']; reason: string; routes: ClosedCard[] }[] = [];
  for (const c of closed) {
    const reason = reasonOf(c);
    const g = out.find((x) => x.why === c.why && x.reason === reason);
    if (g) g.routes.push(c);
    else out.push({ why: c.why, reason, routes: [c] });
  }
  return out;
}
