// ============================================================================
// content/fa/booking-options.ts
// The three intake questions' answers for own booking (spec 19-1 phase 2),
// built from live copy so one answer reads the same everywhere:
//   destinations — content/fa/silk-road.ts atlas (the 15 real ones) + «not yet»;
//   situation    — /fa/which-path «business» answers (same words) + investor (new);
//   when         — /fa/which-path «horizon» question and answers (same words).
// Server side: the page passes these to the client flow as props.
// ============================================================================
import { questions } from './which-path';
import { atlasDestinations } from './silk-road';
import type { HorizonKey, RouteKey, StageKey } from '@/lib/booking/schema';

const fromQuiz = (id: 'business' | 'horizon') => {
  const q = questions.find((x) => x.id === id);
  if (!q) throw new Error(`which-path question ${id} missing`);
  return q;
};
const business = fromQuiz('business');
const horizon = fromQuiz('horizon');

export type Option<K extends string> = { value: K; label: string; detail?: string };

/** (a) Destinations: the 15 real ones (atlas order) and «not yet». */
export const ROUTE_OPTIONS: Option<RouteKey>[] = [
  ...atlasDestinations.map((d) => ({ value: d.key as RouteKey, label: d.name })),
  { value: 'unsure', label: 'هنوز نمی‌دانم' },
];

/** (b) Situation: which-path's four «business» answers (same words), plus investor (new). */
export const STAGE_OPTIONS: Option<StageKey>[] = [
  ...(['revenue', 'mvp', 'idea', 'none'] as const).map((v) => {
    const o = business.options.find((x) => x.value === v);
    if (!o) throw new Error(`which-path business option ${v} missing`);
    return { value: v, label: o.label, detail: o.detail };
  }),
  { value: 'investor', label: 'سرمایه‌گذارم', detail: 'می‌خواهم سرمایه بگذارم یا از مسیر سرمایه‌گذاری بروم' },
];

/** (c) When: which-path's «horizon» answers, same words. */
export const HORIZON_OPTIONS: Option<HorizonKey>[] = horizon.options.map((o) => ({ value: o.value as HorizonKey, label: o.label, detail: o.detail }));

export const labelOf = <K extends string>(options: Option<K>[], v: string) => options.find((o) => o.value === v)?.label ?? v;


/** The question titles that come from the live quiz. */
export const QUIZ_TITLES = { horizon: horizon.title } as const;
