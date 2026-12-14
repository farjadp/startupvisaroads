// ============================================================================
// lib/fa/route-check.ts
// The route checker «آیا برای ‹مسیر› واجد شرایطم؟» (website v2, spec
// design/silk-road/specs/tools.md §3). One template, one route of
// lib/routes-v2 per page. Pure: no React, no storage, no network.
//
// Every criterion the engine can score becomes one question. Where its test
// has a threshold (money, age, founders) the reader gives the actual value,
// so the engine compares the real figure; bands are asked only where the
// data itself is a band (IELTS → CLB, years of work, degree). Each question
// can be left at «نمی‌دانم»: it stays out of the profile and the criterion is
// unscored, never counted as missing (the app's trust rules).
//
// Criteria the engine cannot score are the authority's to judge (panel,
// innovation, business plan). They are listed with «تصمیم با ‹authority›»
// and never counted, met or missing.
//
// The result says how many of the checkable conditions the reader meets,
// which ones are missing, with the criterion's own official wording and
// source, and the route's status. «سه قدم اول من» is built only from the
// missing conditions and the route's own published process steps.
// ============================================================================
import { match, type Profile, type ToUsd } from '@/lib/routes-v2/match';
import type { Criterion, L10n, ProfileField, RouteV2, Test, V2Currency } from '@/lib/routes-v2/types';
import type { RouteExtras } from '@/lib/routes-v2/extras-types';
import { OPTIONS, engineRoute, forHousehold, optionOf, toFinderRoute, type FinderRoute, type Means, type QuestionId, type Who } from './route-finder';

const faOf = (l: L10n) => l.fa ?? l.en;

// ---------------------------------------------------------------------------
// Data the checker page needs (built on the server, sent to the client)
// ---------------------------------------------------------------------------
export type MoneyField = 'liquid' | 'investment' | 'netWorth' | 'income' | 'revenue';
const MONEY_FIELDS: MoneyField[] = ['liquid', 'investment', 'netWorth', 'income', 'revenue'];

/** Fields answered with a choice from the finder's own options (labels in content/fa/which-path.ts). */
const CHOICE_OF: Partial<Record<ProfileField, QuestionId>> = {
  englishClb: 'english',
  degree: 'degree',
  workYears: 'work',
  talentSignals: 'signals',
  businessStage: 'business',
};

const YES_NO: ProfileField[] = ['admission', 'jobOffer', 'endorsement', 'managerial'];

export type CheckAsk =
  | { id: 'citizenship'; kind: 'passport'; criteria: string[] }
  | { id: 'household'; kind: 'household'; criteria: string[] }
  | { id: 'age' | 'founders'; kind: 'number'; criteria: string[] }
  | { id: MoneyField; kind: 'money'; currency: V2Currency; criteria: string[] }
  | { id: ProfileField; kind: 'choice'; question: QuestionId; criteria: string[] }
  | { id: ProfileField; kind: 'yesno'; criteria: string[] };

export type CheckCriterion = {
  key: string;
  label: string;
  weight: number;
  scoreable: boolean;
  /** Plain-Persian explanation from the data (criterion note), when there is one. */
  note?: string;
  /** The official page this criterion is read from: its own, else the route's first source. */
  source: string;
  /** The criterion stands on a programme guideline the fact-check could not confirm further (spec: «طبق راهنمای برنامه»). */
  perGuideline?: boolean;
};

export type CheckStep = { key: string; title: string; detail?: string; link?: string };

export type CheckRoute = {
  slug: string;
  key: string;
  name: string;
  agency: string;
  status: RouteV2['status'];
  /** The route's one decisive fact (Persian). */
  fact: string;
  country: RouteV2['country'];
  guide?: string;
  criteria: CheckCriterion[];
  asks: CheckAsk[];
  /** The route's published process steps (extras), for «سه قدم اول من». */
  steps: CheckStep[];
  sources: { url: string; label?: string; checked: string }[];
  /** The slim engine copy (household lines, blocked passports). */
  finder: FinderRoute;
};

/**
 * Criterion-level sources and the fact-check of 14 Dec 2026:
 * - Denmark: the three-founder cap counts non-EU/EEA founders only (label in the data says so).
 * - Finland: at least two founders, per Business Finland's applying page.
 * - Italy: «up to 5 per start-up» is read from the 2018 ISV guidelines and not
 *   confirmed elsewhere: shown as «طبق راهنمای برنامه» with that source, no stronger claim.
 */
export const CRITERION_SOURCE: Readonly<Record<string, { url: string; perGuideline?: boolean }>> = {
  'dk-startup:team-size': { url: 'https://startupdenmarkprogramme.dk/application-guide-startups' },
  'fi-startup:team-size': { url: 'https://www.startupinfinland.com/applying' },
  'it-startup:team-size': { url: 'https://italiastartupvisa.mise.gov.it/media/documents/Guidelines%20ISV%20ENG%2020_03_2018%20def.pdf', perGuideline: true },
};

const testsOf = (c: Pick<Criterion, 'test' | 'anyOf' | 'alternatives'>): Test[] => [...(c.anyOf?.length ? c.anyOf : c.test ? [c.test] : []), ...(c.alternatives ?? []).flat()];

/** One question per profile field the route's scoreable criteria test, in the criteria's order. */
export function asksFor(r: Pick<RouteV2, 'criteria' | 'blockedCitizenships'>, hasHouseholdLines: boolean): CheckAsk[] {
  const asks: CheckAsk[] = [];
  const add = (a: CheckAsk, key: string) => {
    const have = asks.find((x) => x.id === a.id);
    if (have) {
      if (!have.criteria.includes(key)) have.criteria.push(key);
    } else asks.push({ ...a, criteria: [key] } as CheckAsk);
  };
  if (r.blockedCitizenships) asks.push({ id: 'citizenship', kind: 'passport', criteria: [] });
  const liquidKeys = r.criteria.filter((c) => c.scoreable && testsOf(c).some((t) => t.field === 'liquid')).map((c) => c.key);
  if (liquidKeys.length && hasHouseholdLines) asks.push({ id: 'household', kind: 'household', criteria: liquidKeys });
  for (const c of r.criteria) {
    if (!c.scoreable) continue;
    for (const t of testsOf(c)) {
      const f = t.field;
      if (f === 'age' || f === 'founders') add({ id: f, kind: 'number', criteria: [] }, c.key);
      else if ((MONEY_FIELDS as ProfileField[]).includes(f)) add({ id: f as MoneyField, kind: 'money', currency: ('currency' in t && t.currency) || 'USD', criteria: [] }, c.key);
      else if (CHOICE_OF[f]) add({ id: f, kind: 'choice', question: CHOICE_OF[f]!, criteria: [] }, c.key);
      else if (YES_NO.includes(f)) add({ id: f, kind: 'yesno', criteria: [] }, c.key);
      else if (f === 'citizenship' && !asks.some((a) => a.id === 'citizenship')) asks.unshift({ id: 'citizenship', kind: 'passport', criteria: [c.key] });
    }
  }
  return asks;
}

type ExtrasLike = Pick<RouteExtras, 'funds' | 'founders' | 'timeline' | 'steps'>;

/** The checker's copy of a route (server side). */
export function toCheckRoute(slug: string, r: RouteV2, extras: ExtrasLike | undefined): CheckRoute {
  const finder = toFinderRoute(r, extras);
  const first = r.sources[0]?.url ?? '';
  const householdLines = finder.funds.some((f) => f.householdSize != null || f.per === 'spouse' || f.per === 'child' || f.per === 'children');
  return {
    slug,
    key: r.key,
    name: faOf(r.name),
    agency: faOf(r.agency),
    status: r.status,
    fact: faOf(r.fact),
    country: r.country,
    guide: finder.guide,
    criteria: r.criteria.map((c) => {
      const own = CRITERION_SOURCE[`${r.key}:${c.key}`];
      return {
        key: c.key,
        label: faOf(c.label),
        weight: c.weight,
        scoreable: c.scoreable,
        ...(c.note ? { note: faOf(c.note) } : {}),
        source: own?.url ?? first,
        ...(own?.perGuideline ? { perGuideline: true } : {}),
      };
    }),
    asks: asksFor(r, householdLines),
    steps: (extras?.steps ?? []).map((s) => ({ key: s.key, title: faOf(s.title), detail: faOf(s.detail), ...(s.link ? { link: s.link } : {}) })),
    sources: r.sources.map((s) => ({ url: s.url, checked: s.checked, ...(s.label ? { label: s.label } : {}) })),
    finder,
  };
}

// ---------------------------------------------------------------------------
// Answers → profile
// ---------------------------------------------------------------------------
/** «نمی‌دانم»: the question stays out of the profile. */
export const UNKNOWN = 'skip';

/** Answer values by ask id; a money answer's currency sits under `<id>:cur`. */
export type CheckAnswers = Partial<Record<string, string>>;

/** A Persian or Latin digit string (separators allowed) → a number, or null. */
export function parseAmount(s: string | undefined): number | null {
  if (!s) return null;
  const latin = s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const clean = latin.replace(/[,،٬\s]/g, '').replace('٫', '.');
  if (!/^\d+(\.\d+)?$/.test(clean)) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

/** The currencies a money question offers: the threshold's own, then USD and EUR. */
export const moneyCurrencies = (c: V2Currency): V2Currency[] => Array.from(new Set<V2Currency>([c, 'USD', 'EUR']));

export function toCheckProfile(route: CheckRoute, answers: CheckAnswers, toUsd: ToUsd): { profile: Profile; who: Who } {
  const profile: Profile = {};
  const who: Who = { spouse: false, children: 0, founders: 1 };
  for (const a of route.asks) {
    const v = answers[a.id];
    if (v === undefined || v === '' || v === UNKNOWN) continue;
    switch (a.kind) {
      case 'passport': {
        const o = optionOf('citizenship', v);
        if (o) Object.assign(profile, o.profile);
        break;
      }
      case 'household': {
        const o = optionOf('household', v);
        if (o) Object.assign(who, o.who);
        break;
      }
      case 'number': {
        const n = parseAmount(v);
        if (n === null) break;
        profile[a.id] = n;
        if (a.id === 'founders') who.founders = Math.max(1, Math.round(n));
        break;
      }
      case 'money': {
        const n = parseAmount(v);
        if (n === null) break;
        const cur = (answers[`${a.id}:cur`] as V2Currency | undefined) ?? a.currency;
        const ok = moneyCurrencies(a.currency).includes(cur) ? cur : a.currency;
        profile[a.id] = toUsd(n, ok);
        break;
      }
      case 'choice': {
        const o = optionOf(a.question, v);
        // Only the field this question is about: the business stage option also carries revenue.
        if (o?.profile && a.id in o.profile) profile[a.id] = o.profile[a.id];
        break;
      }
      case 'yesno':
        if (v === 'yes') profile[a.id] = true;
        else if (v === 'no') profile[a.id] = false;
        break;
    }
  }
  return { profile, who };
}

// ---------------------------------------------------------------------------
// The result
// ---------------------------------------------------------------------------
/** A money condition's published amount, scaled for the household (routes-v2 funds lines). */
export type CheckRequired = { field: MoneyField; amount: number; currency: V2Currency; op: 'gte' | 'lte' };

export type CheckRow = CheckCriterion & { state: 'met' | 'close' | 'not-yet' | 'unscored'; required?: CheckRequired[] };

export type CheckResult =
  | { kind: 'paused' | 'closed'; reason: string }
  | { kind: 'blocked'; reason: string }
  | {
      kind: 'checked';
      status: RouteV2['status'];
      /** X of Y checkable conditions met; Z missing (not yet or close); W left unanswered. */
      counts: { have: number; checkable: number; missing: number; unanswered: number };
      met: CheckRow[];
      missing: CheckRow[];
      unanswered: CheckRow[];
      judged: CheckRow[];
      steps: CheckStep[];
      means: Means;
      householdSize: number;
    };

/** How many questions the reader has answered (anything but «نمی‌دانم»). */
export const answeredCount = (route: CheckRoute, answers: CheckAnswers): number =>
  route.asks.filter((a) => {
    const v = answers[a.id];
    return v !== undefined && v !== '' && v !== UNKNOWN;
  }).length;

export function runCheck(route: CheckRoute, answers: CheckAnswers, toUsd: ToUsd): CheckResult {
  if (route.status === 'paused' || route.status === 'closed') return { kind: route.status, reason: route.fact };
  const { profile, who } = toCheckProfile(route, answers, toUsd);
  const passport = typeof profile.citizenship === 'string' ? profile.citizenship : undefined;
  if (passport && route.finder.blocked?.codes.includes(passport)) return { kind: 'blocked', reason: route.finder.blocked.reason };

  const { criteria, means } = forHousehold(route.finder, who);
  const m = match(engineRoute(route.finder, criteria), profile, toUsd);
  const rows: CheckRow[] = route.criteria.map((c, i) => {
    // Every money row carries its amount for this household, never a bare «کم است».
    const tests = criteria[i] ? testsOf(criteria[i]) : [];
    const required = tests.flatMap((t): CheckRequired[] =>
      (MONEY_FIELDS as string[]).includes(t.field) && (t.op === 'gte' || t.op === 'lte') && typeof t.value === 'number'
        ? [{ field: t.field as MoneyField, amount: t.value, currency: ('currency' in t && t.currency) || 'USD', op: t.op }]
        : [],
    );
    return { ...c, state: m.results[i].state, ...(required.length ? { required } : {}) };
  });
  const scoreable = rows.filter((r) => r.scoreable);
  const met = scoreable.filter((r) => r.state === 'met');
  const missing = scoreable.filter((r) => r.state === 'not-yet' || r.state === 'close').sort((a, b) => (a.state === b.state ? b.weight - a.weight : a.state === 'not-yet' ? -1 : 1));
  const unanswered = scoreable.filter((r) => r.state === 'unscored');
  const judged = rows.filter((r) => !r.scoreable);

  return {
    kind: 'checked',
    status: route.status,
    counts: { have: met.length, checkable: scoreable.length, missing: missing.length, unanswered: unanswered.length },
    met,
    missing,
    unanswered,
    judged,
    steps: firstSteps(missing, route.steps),
    means,
    householdSize: 1 + (who.spouse ? 1 : 0) + who.children,
  };
}

/**
 * «سه قدم اول من»: the missing conditions first (heaviest first), then the
 * route's own published steps, three in all. Nothing is invented: a gap step
 * is the criterion's own wording; a process step is the data's.
 */
export function firstSteps(missing: CheckRow[], steps: CheckStep[], n = 3): CheckStep[] {
  const gaps: CheckStep[] = missing.map((r) => ({ key: `gap-${r.key}`, title: r.label, link: r.source }));
  // A route's own «check you qualify» step is what this tool just did.
  return [...gaps, ...steps.filter((s) => s.key !== 'eligibility')].slice(0, n);
}

// ---------------------------------------------------------------------------
// Answers in the URL hash (so Back keeps them). Hash only: a crawler never
// sees a result URL. Only this route's ask ids (and their «:cur») are read.
// ---------------------------------------------------------------------------
const answerKeys = (route: Pick<CheckRoute, 'asks'>): Set<string> => new Set(route.asks.flatMap((a) => (a.kind === 'money' ? [a.id, `${a.id}:cur`] : [a.id])));

export function checkHash(route: Pick<CheckRoute, 'asks'>, answers: CheckAnswers): string {
  const keys = answerKeys(route);
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(answers)) if (keys.has(k) && v && v !== UNKNOWN) q.set(k, v);
  const s = q.toString();
  return s ? `#${s}` : '';
}

export function answersFromHash(route: Pick<CheckRoute, 'asks'>, hash: string): CheckAnswers {
  const keys = answerKeys(route);
  const out: CheckAnswers = {};
  for (const [k, v] of new URLSearchParams(hash.replace(/^#/, ''))) if (keys.has(k) && v) out[k] = v.slice(0, 20);
  return out;
}
