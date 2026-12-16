// ============================================================================
// lib/booking/flow.ts
// The booking panel's state machine (spec 19-1 §5.6), pure so it is tested
// in __tests__/flow.test.ts. Steps: 0 questions · 1 time · 2 details ·
// 3 review · then 'done'. Rules:
//  - a step can be opened only up to maxVisited (the rail's aria-disabled);
//  - questions advance one by one; a tap answers and moves on;
//  - choosing a day clears the slot; changing the zone keeps it (same instant)
//    and moves to the date it falls on there;
//  - 'taken' sends the reader back to time with the slot cleared;
//  - nothing here talks to the server.
// Also: prefill from /fa/which-path (query string or the remembered result).
// ============================================================================
import { dateKeyIn } from './time';
import type { PathId } from '@/lib/fa/path-quiz';
import { B2B_HORIZON_KEYS, B2B_STAGE_KEYS, PERSON_HORIZON_KEYS, PERSON_STAGE_KEYS, ROUTE_KEYS, type HorizonKey, type RouteKey, type StageKey } from './schema';

export type Step = 0 | 1 | 2 | 3;
export const STEP_COUNT = 4;
/** Intake sub-screens: 0 route · 1 stage · 2 horizon · 3 the optional note. */
export type Question = 0 | 1 | 2 | 3;

/** Who the session is for: a founder for themselves, or a business / firm / partner (the B2B door). */
export type Audience = 'person' | 'business';

export type Answers = { audience: Audience; route?: RouteKey; stage?: StageKey; horizon?: HorizonKey; note: string };

/** The stage and horizon keys each door offers. */
export const doorKeys = (a: Audience) =>
  a === 'business' ? { stage: B2B_STAGE_KEYS as readonly string[], horizon: B2B_HORIZON_KEYS as readonly string[] } : { stage: PERSON_STAGE_KEYS as readonly string[], horizon: PERSON_HORIZON_KEYS as readonly string[] };

export type DetailsDraft = {
  name: string;
  email: string;
  phone: string;
  whatsappSame: boolean;
  whatsapp: string;
  telegram: string;
  /** Other people joining the meeting (emails, at most five). */
  guests: string[];
  consent: boolean;
};

export type FlowState = {
  view: 'flow' | 'done';
  step: Step;
  maxVisited: Step;
  question: Question;
  answers: Answers;
  /** Prefilled from the route quiz (shown as a note on the questions step). */
  prefilled: boolean;
  day: string | null;
  start: string | null;
  tz: string | null;
  details: DetailsDraft;
  /** Which way the panel moved last: 1 forward, -1 back (motion only). */
  dir: 1 | -1;
};

export type FlowAction =
  | { type: 'audience'; value: Audience }
  | { type: 'answer'; key: 'route' | 'stage' | 'horizon'; value: string }
  | { type: 'question'; q: Question }
  | { type: 'note'; value: string }
  | { type: 'go'; step: Step }
  | { type: 'next' }
  | { type: 'zone'; tz: string }
  | { type: 'day'; day: string }
  | { type: 'slot'; start: string }
  | { type: 'details'; patch: Partial<DetailsDraft> }
  | { type: 'taken' }
  | { type: 'done' }
  | { type: 'restart' };

export const emptyDetails: DetailsDraft = { name: '', email: '', phone: '', whatsappSame: true, whatsapp: '', telegram: '', guests: [], consent: false };

export function initialFlow(prefill: Partial<Pick<Answers, 'audience' | 'route' | 'stage' | 'horizon'>> = {}): FlowState {
  const complete = Boolean(prefill.route && prefill.stage && prefill.horizon);
  const audience: Audience = prefill.audience ?? 'person';
  return {
    view: 'flow',
    step: complete ? 1 : 0,
    maxVisited: complete ? 1 : 0,
    question: firstOpenQuestion({ ...prefill, audience, note: '' }),
    answers: { ...prefill, audience, note: '' },
    prefilled: Boolean(prefill.route || prefill.stage || prefill.horizon),
    day: null,
    start: null,
    tz: null,
    details: emptyDetails,
    dir: 1,
  };
}

export function firstOpenQuestion(a: Answers): Question {
  if (!a.route) return 0;
  if (!a.stage) return 1;
  if (!a.horizon) return 2;
  return 3;
}

export const intakeDone = (a: Answers) => Boolean(a.route && a.stage && a.horizon);

/** May the reader leave this step forward? (Details are checked by the form itself before `next`.) */
export function canAdvance(s: FlowState): boolean {
  if (s.step === 0) return intakeDone(s.answers);
  if (s.step === 1) return Boolean(s.start);
  return true;
}

const asKey = <T extends readonly string[]>(keys: T, v: string): T[number] | undefined => (keys as readonly string[]).includes(v) ? (v as T[number]) : undefined;

export function flowReducer(s: FlowState, a: FlowAction): FlowState {
  switch (a.type) {
    case 'audience': {
      if (a.value === s.answers.audience) return s;
      // Switching doors keeps the destination and the note; the two door-specific answers start again.
      const answers: Answers = { ...s.answers, audience: a.value, stage: undefined, horizon: undefined };
      return { ...s, answers, step: 0, question: firstOpenQuestion(answers), maxVisited: 0, prefilled: false, dir: 1 };
    }
    case 'answer': {
      const door = doorKeys(s.answers.audience);
      const keys = a.key === 'route' ? ROUTE_KEYS : a.key === 'stage' ? door.stage : door.horizon;
      const v = asKey(keys, a.value);
      if (!v) return s;
      const answers = { ...s.answers, [a.key]: v } as Answers;
      // Single tap: answering moves to the next unanswered question after this one, else the first open one (the note when all are answered).
      const KEYS = ['route', 'stage', 'horizon'] as const;
      const at = KEYS.indexOf(a.key);
      const later = KEYS.findIndex((k, i) => i > at && !answers[k]);
      const question = (later >= 0 ? later : firstOpenQuestion(answers)) as Question;
      return { ...s, answers, question, dir: 1 };
    }
    case 'question':
      if (a.q > firstOpenQuestion(s.answers)) return s;
      return { ...s, question: a.q, dir: a.q < s.question ? -1 : 1 };
    case 'note':
      return { ...s, answers: { ...s.answers, note: a.value.slice(0, 1000) } };
    case 'go':
      if (a.step > s.maxVisited || s.view !== 'flow') return s;
      return { ...s, step: a.step, dir: a.step < s.step ? -1 : 1 };
    case 'next': {
      if (!canAdvance(s) || s.step === 3) return s;
      const step = (s.step + 1) as Step;
      return { ...s, step, maxVisited: (Math.max(s.maxVisited, step) as Step), dir: 1 };
    }
    case 'zone':
      // Same instant, new wall clock: keep the slot and open the day it falls on in the new zone.
      return { ...s, tz: a.tz, day: s.start ? dateKeyIn(Date.parse(s.start), a.tz) : s.day };
    case 'day':
      return a.day === s.day ? s : { ...s, day: a.day, start: null };
    case 'slot':
      return { ...s, start: a.start };
    case 'details':
      return { ...s, details: { ...s.details, ...a.patch } };
    case 'taken':
      return { ...s, view: 'flow', step: 1, start: null, maxVisited: (Math.max(s.maxVisited, 1) as Step), dir: -1 };
    case 'done':
      return { ...s, view: 'done', dir: 1 };
    case 'restart': {
      // «رزرو دوباره» keeps the three answers (design QA 12): straight to the time step, note cleared.
      const { audience, route, stage, horizon } = s.answers;
      return { ...initialFlow({ audience, route, stage, horizon }), prefilled: false, tz: s.tz };
    }
  }
}

// ─── history (spec 19-1 §5.6: Browser Back walks the steps) ─────────────────

/** `?step=3` → 2 (the URL counts from 1, like the rail). Anything else → null. */
export function stepFromSearch(search: string): Step | null {
  const v = new URLSearchParams(search).get('step');
  if (!v || !/^[1-4]$/.test(v)) return null;
  return (Number(v) - 1) as Step;
}

/** The query string with `step` set for a step, every other parameter kept (the prefill answers ride along). */
export function searchWithStep(search: string, step: Step): string {
  const q = new URLSearchParams(search);
  q.set('step', String(step + 1));
  return `?${q.toString()}`;
}

/**
 * The step a URL may open now: a step the reader has not reached (a deep
 * link, a reload — nothing is stored) falls back to the first open step.
 */
export function reachableStep(s: FlowState, wanted: Step | null): Step {
  if (wanted === null) return s.step;
  return wanted <= s.maxVisited ? wanted : s.maxVisited;
}

// ─── idempotency key after an answer ───────────────────────────────────────

/**
 * Keep the booking attempt's idempotency key for the next click? Only when
 * the same attempt may still be in flight: the request itself threw (we do
 * not know what the server did) or the server said the calendar answer was
 * lost ('pending', settled by asking again with the same key). Any definite
 * answer ends the attempt: a retry is a new attempt with a new key, or the
 * server would answer it with the old outcome.
 */
export function keepKeyAfter(outcome: 'threw' | 'pending' | 'failed' | 'rate' | 'taken' | 'invalid' | 'exists' | 'closed' | 'off'): boolean {
  return outcome === 'threw' || outcome === 'pending';
}

// ─── prefill from /fa/which-path ───────────────────────────────────────────

/**
 * The route quiz's result ids → our destination keys. Typed against the
 * quiz's PathId, so a new quiz result fails the build until it is mapped.
 */
const PATH_TO_ROUTE: Record<PathId, RouteKey> = {
  finland: 'finland',
  denmark: 'denmark',
  netherlands: 'netherlands',
  estonia: 'estonia',
  italy: 'italy',
  turkey: 'turkey',
  atlantic: 'canada',
  eb2niw: 'usa',
  'too-early': 'unsure',
};

/** The quiz result's guide path → our destination key (for the remembered result, which keeps only the href). */
const HREF_TO_ROUTE: Record<string, RouteKey> = {
  '/europe/finland': 'finland',
  '/europe/denmark': 'denmark',
  '/europe/netherlands': 'netherlands',
  '/europe/estonia': 'estonia',
  '/europe/italy': 'italy',
  '/turkey-tech-visa': 'turkey',
  '/pnp/new-brunswick': 'canada',
  '/usa-eb2-niw': 'usa',
  '/mentorship': 'unsure',
};

export function routeFromHref(href: string): RouteKey | undefined {
  return HREF_TO_ROUTE[href];
}

/** `?route=finland&stage=mvp&horizon=medium` (or `path=` with a quiz result id). Unknown values are ignored. */
export function prefillFromQuery(q: URLSearchParams): Partial<Pick<Answers, 'audience' | 'route' | 'stage' | 'horizon'>> {
  const out: Partial<Pick<Answers, 'audience' | 'route' | 'stage' | 'horizon'>> = {};
  // `?for=business` opens the B2B door (the partners page links here with it).
  const audience: Audience = q.get('for') === 'business' ? 'business' : 'person';
  const door = doorKeys(audience);
  const route = asKey(ROUTE_KEYS, q.get('route') ?? '') ?? (PATH_TO_ROUTE as Record<string, RouteKey | undefined>)[q.get('path') ?? ''];
  const stage = asKey(door.stage, q.get('stage') ?? '') as StageKey | undefined;
  const horizon = asKey(door.horizon, q.get('horizon') ?? '') as HorizonKey | undefined;
  if (audience === 'business') out.audience = audience;
  if (route) out.route = route;
  if (stage) out.stage = stage;
  if (horizon) out.horizon = horizon;
  return out;
}

/**
 * The link /fa/which-path's result uses to send a reader here with the
 * answers they already gave (for the quiz builder):
 *   bookingHrefFromQuiz(recommendation.path, { business: answers.business, horizon: answers.horizon })
 *   → '/book-meeting?path=finland&stage=mvp&horizon=medium'
 * A Persian-site path (no /fa: pass it through the same link helper as the
 * quiz's other result links). `path` is the result's PathId; `business` and
 * `horizon` are the quiz's own answer values. Unknown values are dropped, so
 * the worst case is '/book-meeting' with step 1 open. With all three the
 * page opens on the time step, with a note that the answers came from the
 * quiz; the reader can change them.
 */
export function bookingHrefFromQuiz(path: PathId | string, answers: { business?: string; horizon?: string }): string {
  const q = new URLSearchParams();
  if (path in PATH_TO_ROUTE) q.set('path', path);
  if (answers.business && asKey(PERSON_STAGE_KEYS, answers.business)) q.set('stage', answers.business);
  if (answers.horizon && asKey(PERSON_HORIZON_KEYS, answers.horizon)) q.set('horizon', answers.horizon);
  const s = q.toString();
  return `/book-meeting${s ? `?${s}` : ''}`;
}
