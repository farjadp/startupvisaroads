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
  denmark: 'Дания',
  netherlands: 'Нидерланды',
  finland: 'Финляндия',
  estonia: 'Эстония',
  italy: 'Италия',
  spain: 'Испания',
  belgium: 'Бельгия',
  bulgaria: 'Болгария',
  uk: 'Великобритания',
  canada: 'Канада',
  usa: 'США',
  chile: 'Чили',
  turkey: 'Турция',
  australia: 'Австралия',
  israel: 'Израиль',
};

/** (a) Destinations: the 15 real ones (atlas order) and "not yet". */
export const ROUTE_OPTIONS: Option<RouteKey>[] = [
  ...atlasDestinations.map((d) => {
    const label = ROUTE_NAMES_EN[d.key];
    if (!label) throw new Error(`English name for route ${d.key} missing`);
    return { value: d.key as RouteKey, label };
  }),
  { value: 'unsure', label: 'Пока не знаю' },
];

/** (b) Situation: which-path's four "business" answers (same words), plus investor. */
export const STAGE_OPTIONS: Option<StageKey>[] = [
  ...(['revenue', 'mvp', 'idea', 'none'] as const).map((v) => {
    const o = business.options.find((x) => x.value === v);
    if (!o) throw new Error(`English which-path business option ${v} missing`);
    return { value: v, label: o.label, ...(o.detail ? { detail: o.detail } : {}) };
  }),
  { value: 'investor', label: "Я инвестор", detail: 'Хочу инвестировать или переехать по инвестиционному маршруту' },
];

/** (c) When: which-path's "horizon" answers, same words. */
export const HORIZON_OPTIONS: Option<HorizonKey>[] = horizon.options.map((o) => ({ value: o.value as HorizonKey, label: o.label, ...(o.detail ? { detail: o.detail } : {}) }));

/** The question titles that come from the live quiz. */
export const QUIZ_TITLES = { horizon: horizon.title } as const;

/** The B2B door (a business, firm or partner): «what kind of business» goes in the stage column. */
export const B2B_STAGE_OPTIONS: Option<StageKey>[] = [
  { value: 'b2b-advisor', label: 'Иммиграционный консультант или юрист (RCIC, юрист)' },
  { value: 'b2b-agency', label: 'Иммиграционное агентство или фирма' },
  { value: 'b2b-incubator', label: 'Акселератор, инкубатор или университет' },
  { value: 'b2b-company', label: 'Компания или работодатель' },
  { value: 'b2b-other', label: 'Другой вид бизнеса' },
];

/** The B2B door: «what is the session about» goes in the horizon column. */
export const B2B_TOPIC_OPTIONS: Option<HorizonKey>[] = [
  { value: 'b2b-partner', label: 'Партнёрство и направление клиентов' },
  { value: 'b2b-clients', label: 'Основатели, с которыми мы уже работаем' },
  { value: 'b2b-team', label: 'Переезд или найм сотрудников за рубежом' },
  { value: 'b2b-other', label: 'Другое' },
];

/** Every stage and horizon label, both doors (team alert, admin list). */
export const ALL_STAGE_OPTIONS: Option<StageKey>[] = [...STAGE_OPTIONS, ...B2B_STAGE_OPTIONS];
export const ALL_HORIZON_OPTIONS: Option<HorizonKey>[] = [...HORIZON_OPTIONS, ...B2B_TOPIC_OPTIONS];
