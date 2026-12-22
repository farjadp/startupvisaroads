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
import type { HorizonKey, IdeaPlan, RouteKey, StageKey } from '@/lib/booking/schema';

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

/**
 * The six destinations shown first on step 1 (design QA 6: «not crowded»);
 * the rest sit under «سایر مقصدها», still in the page HTML. There is no
 * booking data yet, so this is an editorial choice for the owner to change:
 * the site's main business routes. Order here is display order.
 */
export const POPULAR_ROUTES: RouteKey[] = ['canada', 'finland', 'netherlands', 'denmark', 'estonia', 'uk'];

/** Step 1's destination groups: six first, the rest folded, «not yet» last. Every live route stays. */
export function splitRoutes<T extends { value: string }>(options: T[], popular: readonly string[] = POPULAR_ROUTES) {
  const unsure = options.filter((o) => o.value === 'unsure');
  const real = options.filter((o) => o.value !== 'unsure');
  const top = popular.map((k) => real.find((o) => o.value === k)).filter((o): o is T => Boolean(o));
  const rest = real.filter((o) => !top.includes(o));
  return { top, rest, unsure };
}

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

/** The B2B door (a business, firm or partner): «what kind of business» goes in the stage column. */
export const B2B_STAGE_OPTIONS: Option<StageKey>[] = [
  { value: 'b2b-advisor', label: 'مشاور مهاجرت یا وکیل (RCIC، وکیل)' },
  { value: 'b2b-agency', label: 'آژانس یا مؤسسه‌ی مهاجرتی' },
  { value: 'b2b-incubator', label: 'شتاب‌دهنده، مرکز رشد یا دانشگاه' },
  { value: 'b2b-company', label: 'شرکت یا کارفرما' },
  { value: 'b2b-other', label: 'کسب‌وکار دیگر' },
];

/** The B2B door: «what is the session about» goes in the horizon column. */
export const B2B_TOPIC_OPTIONS: Option<HorizonKey>[] = [
  { value: 'b2b-partner', label: 'همکاری و ارجاع مشتری' },
  { value: 'b2b-clients', label: 'پرونده‌ی کارآفرینانی که با آن‌ها کار می‌کنیم' },
  { value: 'b2b-team', label: 'انتقال یا استخدام نیرو در خارج' },
  { value: 'b2b-other', label: 'موضوع دیگر' },
];

/** The idea-assessment session: the package, in the horizon column. */
export const IDEA_PLAN_OPTIONS: Option<IdeaPlan>[] = [
  { value: 'idea-simple', label: 'ساده' },
  { value: 'idea-standard', label: 'معمولی' },
  { value: 'idea-premium', label: 'پریمیوم' },
];

/** Every stage and horizon label, all doors (team alert, admin list). */
export const ALL_STAGE_OPTIONS: Option<StageKey>[] = [...STAGE_OPTIONS, ...B2B_STAGE_OPTIONS];
export const ALL_HORIZON_OPTIONS: Option<HorizonKey | IdeaPlan>[] = [...HORIZON_OPTIONS, ...B2B_TOPIC_OPTIONS, ...IDEA_PLAN_OPTIONS];
