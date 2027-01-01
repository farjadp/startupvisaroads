// ============================================================================
// lib/pricing/fa-models.ts
// The Persian site's own cooperation model (Farjad, 1 Jan 2027 announcement,
// Persian-speaking market only). The pricing document shares every amount
// between /en and /fa by design (types.ts); this layer is the one deliberate
// exception. It is applied to the loaded document for locale "fa" only, so
// /en keeps the admin-edited prices and wording untouched.
//
//   - Finland, Denmark and the Netherlands card (eu-nordic): three models per
//     family (no refund / 10% / 100%) and three per full team (no refund /
//     20% / 100%).
//   - The routes whose Persian guides carry the new model: their payment
//     milestones become the four stages (50 / 20 / 25 / 5 %).
//   - The FAQ answer about "one family, two families, a full team" tiers.
//
// While this file applies, admin edits to these Persian fields do not show
// on /fa/pricing. Remove the override to hand them back to the admin form.
// ============================================================================
import type { FaqItem, PricingDoc, PriceLine } from './types';

const line = (fa: string, amount: number): PriceLine => ({ label: { en: fa, fa }, amount });

export const FA_NORDIC_MODELS: PriceLine[] = [
  line('هر خانواده، مدل اول (بدون بازگشت وجه)', 20000),
  line('هر خانواده، مدل دوم (۱۰٪ بازگشت وجه)', 26000),
  line('هر خانواده، مدل سوم (۱۰۰٪ بازگشت وجه)', 36000),
  line('تیم کامل، مدل اول (بدون بازگشت وجه)', 40000),
  line('تیم کامل، مدل دوم (۲۰٪ بازگشت وجه)', 50000),
  line('تیم کامل، مدل سوم (۱۰۰٪ بازگشت وجه)', 65000),
];

export const FA_NORDIC_NOTE =
  'شرایط بازگشت وجه و موارد مشمول آن در قرارداد نوشته می‌شود. مدل بازگشت وجه تضمین تأییدیه یا ویزا نیست؛ تصمیم نهایی با مراجع رسمی کشور مقصد است.';

export const FA_FOUR_STAGES: string[] = [
  'قسط اول (۵۰٪) هنگام عقد قرارداد',
  'قسط دوم (۲۰٪) با ارسال رسمی پرونده',
  'قسط سوم (۲۵٪) با صدور تأییدیه',
  'قسط چهارم (۵٪) با صدور ویزا',
];

/** Groups whose Persian guides describe the four-stage payment. */
export const FA_FOUR_STAGE_GROUPS = new Set(['eu-nordic', 'eu-spain-italy', 'eu-belgium-bulgaria', 'tr-tech-visa']);

const TIERS_FAQ_A =
  'برای فنلاند، دانمارک و هلند سه مدل همکاری داریم: بدون بازگشت وجه، با بازگشت بخشی از مبلغ، و با بازگشت کامل مبلغ؛ هم برای هر خانواده و هم برای تیم کامل. مبلغ هر مدل روی کارت همین مسیر آمده است. در همه‌ی مدل‌ها پرداخت در چهار مرحله است. هزینه‌های دولتی و وکیل جزو قیمت ما نیست.';

function rewriteFaq(items: FaqItem[]): FaqItem[] {
  return items.map((f) => (f.a.includes('دو خانواده') ? { ...f, a: TIERS_FAQ_A } : f));
}

/** The document as /fa/pricing shows it. Pure; returns the input unchanged for every other locale. */
export function withFaModels(doc: PricingDoc, locale: string): PricingDoc {
  if (locale !== 'fa') return doc;
  return {
    ...doc,
    groups: doc.groups.map((g) => {
      if (!FA_FOUR_STAGE_GROUPS.has(g.key)) return g;
      const out = { ...g, paymentMilestones: { ...g.paymentMilestones, fa: FA_FOUR_STAGES } };
      if (g.key === 'eu-nordic') {
        out.prices = FA_NORDIC_MODELS;
        out.note = { ...g.note, fa: FA_NORDIC_NOTE };
      }
      return out;
    }),
    copy: { ...doc.copy, fa: { ...doc.copy.fa, faq: { ...doc.copy.fa.faq, items: rewriteFaq(doc.copy.fa.faq.items) } } },
  };
}
