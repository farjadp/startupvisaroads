// ============================================================================
// content/en/booking-options.ts
// NEW ENGLISH COPY, mirrors content/fa/booking-options.ts. The three intake
// questions' answers on /en/book-meeting, same keys as the Persian lists:
//   destinations — the same 15 atlas routes (atlas order) and "not yet";
//   situation    — /en/which-path "business" answers (same words) + investor;
//   when         — /en/which-path "horizon" question and answers (same words).
// Server side: the page passes these to the client flow as props.
// ============================================================================
import { enQuestions } from '@/app/[locale]/(public)/which-path/en-copy';
import { atlasDestinations } from '@/content/fa/silk-road';
import type { Option } from '@/content/fa/booking-options';
import type { HorizonKey, RouteKey, StageKey } from '@/lib/booking/schema';

const fromQuiz = (id: 'business' | 'horizon') => {
  const q = enQuestions.find((x) => x.id === id);
  if (!q) throw new Error(`English which-path question ${id} missing`);
  return q;
};
const business = fromQuiz('business');
const horizon = fromQuiz('horizon');

/** English names of the atlas destinations (the names the English site uses). */
export const ROUTE_NAMES_EN: Record<string, string> = {
  denmark: 'Denmark',
  netherlands: 'Netherlands',
  finland: 'Finland',
  estonia: 'Estonia',
  italy: 'Italy',
  spain: 'Spain',
  belgium: 'Belgium',
  bulgaria: 'Bulgaria',
  uk: 'United Kingdom',
  canada: 'Canada',
  usa: 'United States',
  chile: 'Chile',
  turkey: 'Türkiye',
  australia: 'Australia',
  israel: 'Israel',
};

/** (a) Destinations: the 15 real ones (atlas order) and "not yet". */
export const ROUTE_OPTIONS: Option<RouteKey>[] = [
  ...atlasDestinations.map((d) => {
    const label = ROUTE_NAMES_EN[d.key];
    if (!label) throw new Error(`English name for route ${d.key} missing`);
    return { value: d.key as RouteKey, label };
  }),
  { value: 'unsure', label: 'Not sure yet' },
];

/** (b) Situation: which-path's four "business" answers (same words), plus investor. */
export const STAGE_OPTIONS: Option<StageKey>[] = [
  ...(['revenue', 'mvp', 'idea', 'none'] as const).map((v) => {
    const o = business.options.find((x) => x.value === v);
    if (!o) throw new Error(`English which-path business option ${v} missing`);
    return { value: v, label: o.label, ...(o.detail ? { detail: o.detail } : {}) };
  }),
  { value: 'investor', label: "I'm an investor", detail: 'I want to invest, or to go by an investment route' },
];

/** (c) When: which-path's "horizon" answers, same words. */
export const HORIZON_OPTIONS: Option<HorizonKey>[] = horizon.options.map((o) => ({ value: o.value as HorizonKey, label: o.label, ...(o.detail ? { detail: o.detail } : {}) }));

/** The question titles that come from the live quiz. */
export const QUIZ_TITLES = { horizon: horizon.title } as const;
