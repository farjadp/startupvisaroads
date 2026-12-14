// ============================================================================
// components/silk-road/cases/words.ts
// Interface words of the v2 case pages (templates 13, 14) that the live
// COPY (components/case-studies/copy.ts) does not have. They carry no claim
// about any case. Every title, step, lesson, date and outcome comes from the
// database; the legal wording (outcome lines, disclaimers) stays in COPY.
// ============================================================================
import { routeLabel } from '@/components/case-studies/copy';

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
