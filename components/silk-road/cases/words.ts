// ============================================================================
// components/silk-road/cases/words.ts
// Interface words of the v2 case pages (templates 13, 14) that the live
// COPY (components/case-studies/copy.ts) does not have. They carry no claim
// about any case. Every title, step, lesson, date and outcome comes from the
// database; the legal wording (outcome lines, disclaimers) stays in COPY.
// ============================================================================
import { routeLabel, type Lang } from '@/components/case-studies/copy';

export const caseWords = {
  // 13 (spec 13 §9)
  home: 'خانه',
  crumb: 'پرونده‌ها',
  otherCases: 'پرونده‌های دیگر',
  readFull: 'خواندن تحلیل کامل ←',
  readCase: 'خواندن پرونده ←',
  emptyBody: 'فیلتر مسیر یا نتیجه را عوض کنید، یا همه پرونده‌ها را ببینید.',
  dataReportsLead: 'دنبال آمار هستید، نه رأی دادگاه؟ ',
  dataReportsLink: 'گزارش‌های آماری',
  stepsLabel: 'سه گام این پرونده',
  stepTitles: { court: ['ماجرا', 'حکم دادگاه', 'نتیجه'], client: ['مشکل', 'روی چه کار کردیم', 'به کجا رسید'] },
  // 14 (spec 14 §9)
  toLessons: 'درس‌ها برای پرونده شما ↓',
  toFaq: 'پرسش‌ها ↓',
  timeline: 'روند پرونده',
  related: 'پرونده‌های دیگر در همین مسیر',
  allCases: 'همه پرونده‌ها',
  outcomeNoteLabel: 'یادداشت نتیجه',
  officialButton: 'متن رسمی رأی',
} as const;

/**
 * The route's Persian label inside v2 only. `express-entry` is missing from
 * the live ROUTES, so the live page prints the Latin fallback «Express
 * entry»; v2 uses the site's Persian name. The live ROUTES is not changed, so
 * the v1 page renders exactly as production.
 */
const V2_ROUTE_FA: Record<string, string> = { 'express-entry': 'اکسپرس انتری' };

export function routeLabelFa(route: string): string {
  return V2_ROUTE_FA[route] ?? routeLabel(route, 'fa');
}

/**
 * English (the /en v2 case pages, siteV2TemplateFor('en', 'cases')). Step
 * titles are the live English section names (COPY.en.sections) and the
 * outcome label; the data-reports line and «All case studies» are the live
 * English index and case page's own words. The rest are control labels.
 */
export const caseWordsEn: { [K in keyof typeof caseWords]: K extends 'stepTitles' ? { court: readonly string[]; client: readonly string[] } : string } = {
  home: 'Home',
  crumb: 'Case studies',
  otherCases: 'Other cases',
  readFull: 'Read the full analysis →',
  readCase: 'Read the case →',
  emptyBody: 'Change the route or outcome filter, or see all cases.',
  dataReportsLead: 'Looking for statistics rather than rulings? ',
  dataReportsLink: 'Data reports',
  stepsLabel: 'Three steps of this case',
  stepTitles: { court: ['Facts', 'What the Court held', 'Outcome'], client: ['The problem', 'What we worked on', 'Where it stands'] },
  toLessons: 'Lessons for your file ↓',
  toFaq: 'Questions ↓',
  timeline: 'Case timeline',
  related: 'Other cases on this route',
  allCases: 'All case studies',
  outcomeNoteLabel: 'Outcome note',
  officialButton: 'Read the official decision',
};

export type CaseWords = typeof caseWordsEn;

/** The v2 case words for a language; Persian by default. */
export function caseWordsFor(lang: Lang = 'fa'): CaseWords {
  return lang === 'en' ? caseWordsEn : caseWords;
}

/** The route label inside v2: the Persian v2 name, or the live English label. */
export function routeLabelFor(route: string, lang: Lang = 'fa'): string {
  return lang === 'en' ? routeLabel(route, 'en') : routeLabelFa(route);
}
