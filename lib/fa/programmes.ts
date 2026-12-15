// ============================================================================
// lib/fa/programmes.ts
// Machine-readable thresholds for the routes the Persian site covers, and a
// pure function that measures one reader against one route.
//
// WHY THIS EXISTS SEPARATELY FROM `facts`
// Each page already states its numbers, but as Persian prose — «۱٬۰۳۰ تا
// ۱٬۲۱۰ یورو در ماه», «۵۰۰٬۰۰۰ دلار کانادا». Prose is right for a reader and
// useless to a calculator. So the same numbers exist twice, which is a real
// drift risk: **when a threshold changes, change it here and in the page's
// `facts`.** Every rule therefore carries `updated` and `source`, and a test
// asserts both are present, so a stale rule is at least visibly stale.
//
// This is triage, not advice. It tells a reader which thresholds they clear
// today; it does not tell them they will be accepted.
// ============================================================================

export type Currency = 'CAD' | 'DKK' | 'EUR' | 'TRY' | 'USD';

/**
 * Indicative rates, only for showing a reader roughly where they stand
 * against a threshold quoted in another currency. DKK and TRY reviewed
 * 2026-09-08; EUR and USD are the Bank of Canada daily average for
 * 2026-12-14 (FXEURCAD, FXUSDCAD) — see RATES_DATE.
 * Never used for anything that has to be exact, and always shown as
 * approximate in the UI.
 *
 * The lira is the one to distrust: Turkish inflation moves it fast enough
 * that this number is stale between reviews, so the Türkiye guide publishes
 * no lira amounts in prose and this rate exists only to place a reader
 * roughly against the 500,000 TRY capital condition.
 */
export const RATES_TO_CAD: Record<Currency, number> = {
  CAD: 1,
  DKK: 0.2,
  EUR: 1.5506,
  TRY: 0.033,
  USD: 1.4428,
};

/** When the EUR and USD rates were taken (Bank of Canada daily average). */
export const RATES_DATE = '2026-12-14';

/** Currencies a reader may type their money in. */
export const INPUT_CURRENCIES = ['CAD', 'USD', 'EUR'] as const satisfies readonly Currency[];
export type InputCurrency = (typeof INPUT_CURRENCIES)[number];

export type Rule = {
  key: string;
  /** Persian name, as it appears on the page this links to. */
  name: string;
  /** Locale-agnostic path of the guide. */
  href: string;
  founders?: { min?: number; max?: number };
  /** Minimum personal net worth. */
  netWorth?: { amount: number; currency: Currency };
  /** Minimum investment into the business. */
  investment?: { amount: number; currency: Currency };
  /** Settlement funds the applicant must show, expressed for a full year. */
  yearlyFunds?: { amount: number; currency: Currency; perFounder?: boolean; note?: string };
  age?: { min: number; max: number };
  /** Minimum CLB band, when the programme sets one. */
  clb?: number;
  /** The furthest the venture must have got. */
  venture?: 'idea' | 'mvp' | 'revenue';
  /** A condition this calculator cannot measure — surfaced, never scored. */
  unscored?: string[];
  updated: string;
  source: string;
};

export const RULES: Rule[] = [
  {
    key: 'denmark',
    name: 'ویزای استارتاپ دانمارک',
    href: '/europe/denmark',
    founders: { max: 3 },
    // Must equal lib/funds.ts (checked by mobile/src/content/funds.test.ts).
    yearlyFunds: { amount: 153240, currency: 'DKK', perFounder: true, note: 'مجرد؛ ۳۰۶٬۴۸۰ با همسر، ۳۵۶٬۹۰۴ با همسر و فرزند و ۲۰۳٬۶۶۴ با فرزند و بدون همسر' },
    unscored: ['تأیید پنل کارشناسان Start-up Denmark', 'سهمیه‌ی سالانه ۷۵ نفر، بر اساس نفر نه تیم'],
    // Re-checked against SIRI on 2026-10-27: no change.
    updated: '2026-10-27',
    source: 'https://www.nyidanmark.dk/en-GB/You-want-to-apply/Work/Start-up-Denmark',
  },
  {
    key: 'finland',
    name: 'ویزای استارتاپ فنلاند',
    href: '/europe/finland',
    founders: { min: 2 },
    yearlyFunds: { amount: 12360, currency: 'EUR', perFounder: true, note: '۱٬۰۳۰ تا ۱٬۲۱۰ یورو در ماه، بسته به شهر' },
    unscored: ['گواهی واجد شرایط بودن از Business Finland'],
    updated: '2026-09-06',
    // The funds rule is Migri's, not Business Finland's.
    source: 'https://migri.fi/en/start-up-entrepreneur',
  },
  {
    key: 'estonia',
    name: 'ویزای استارتاپ استونی',
    href: '/europe/estonia',
    founders: { min: 1 },
    // Must equal 12 × lib/funds.ts (checked by mobile/src/content/funds.test.ts).
    yearlyFunds: { amount: 10560, currency: 'EUR', perFounder: true, note: '۸۸۰ یورو در ماه — چهار برابر سطح معیشت ۲۲۰ یورو' },
    venture: 'mvp',
    // The Startup Committee is made up of members of the Estonian start-up
    // community (Startup Estonia, PPA), not an Interior Ministry body
    // (research 2026-10-27, docs/research/app-v3/ee.md).
    unscored: ['تأیید کمیته‌ی استارتاپ استونی (Startup Committee)، ظرف ۱۰ روز کاری'],
    updated: '2026-10-27',
    source: 'https://www.politsei.ee/en/instructions/residence-permit-for-business/for-start-up-entrepreneurs',
  },
  {
    key: 'netherlands',
    name: 'ویزای استارتاپ هلند',
    href: '/europe/netherlands',
    founders: { min: 1 },
    unscored: [
      'قرارداد امضاشده با فسیلیتیتور مورد تأیید RVO',
      // Deliberately unscored: the Dutch amount tracks the statutory minimum
      // wage and changes on 1 January AND 1 July, so a figure in this
      // quarterly-reviewed table would be wrong half the year.
      // No family figure: IND publishes no start-up family amount (the
      // 2,523.96/month figure is the family-reunification sponsor amount,
      // a different permit). Research 2026-10-27, docs/research/app-v3/nl.md.
      'تمکن مالی یک سال کامل — حدود ۲۱٬۲۰۰ یورو برای یک نفر (از ۱ ژوئیه‌ی ۲۰۲۶)، اما هر شش ماه تغییر می‌کند. IND برای خانواده‌ی متقاضی استارتاپ رقم جداگانه‌ای اعلام نکرده است',
      'اقامت اولیه حداکثر یک سال است و تمدید نمی‌شود',
      'محصول باید برای بازار هلند واقعاً جدید باشد',
    ],
    updated: '2026-10-27',
    source: 'https://ind.nl/en/residence-permits/work/start-up',
  },
  {
    key: 'italy',
    name: 'ویزای استارتاپ ایتالیا',
    href: '/europe/italy',
    // A real cap, and the one number the Persian material in circulation gets
    // wrong: the guidelines allow a maximum of five Certificates of No
    // Impediment per startup, and no more than ten even in exceptional cases.
    // Five is the rule; ten is a discretion, so five is what is scored.
    founders: { min: 1, max: 5 },
    // Project funds, for the whole team rather than per founder — and the
    // guidelines call the figure "purely indicative" for teams, with the
    // Committee free to demand considerably more. Scored as the floor it is.
    investment: { amount: 50000, currency: 'EUR' },
    // Deliberately NOT expressed as yearlyFunds. Italy's ~€8,500 is the
    // applicant's INCOME in the previous year, not settlement funds they must
    // hold, and the comparison table's «تمکن مالی سالانه» column would tell a
    // reader with savings but no declared income that they clear a bar they
    // do not. Named below instead, where it is read rather than scored.
    unscored: [
      'درآمد سال گذشته‌ی هر متقاضی بالای حدود ۸٬۵۰۰ یورو — یک آزمون درآمد است، نه پس‌انداز',
      'تأیید کمیته‌ی فنی MIMIT با رأی اکثریت ساده',
      'احراز دست‌کم یکی از سه شاخص نوآوری ماده‌ی ۲۵ قانون ۱۷۹/۲۰۱۲',
      // Named because the guidelines name it: a file with no prior connection
      // to Italy is listed among the reasons a business plan is judged weak.
      'پیوند قبلی با ایتالیا و اکوسیستم نوآوری آن — نبودش صراحتاً از نشانه‌های ضعف پرونده است',
      'هم‌خوانی تحصیلات و سابقه‌ی متقاضی با حوزه‌ی طرح',
      'فعالیت غالبِ مشاوره‌ای یا واسطه‌گری از دسامبر ۲۰۲۴ پذیرفته نمی‌شود (قانون ۱۹۳/۲۰۲۴)',
      'مسیر پیوستن به استارتاپ موجود: ۱۰۰٬۰۰۰ یورو از منابع خودِ متقاضی و شرکتی دست‌کم سه‌ساله',
    ],
    updated: '2026-09-24',
    source: 'https://italiastartupvisa.mise.gov.it/',
  },
  {
    key: 'spain',
    name: 'ویزای استارتاپ اسپانیا',
    href: '/europe/spain',
    // No founder cap in Ley 14/2013 — ENISA weighs each partner separately.
    founders: { min: 1 },
    // 100% of the monthly IPREM (€600 in 2026, frozen since 2023) × 12, per
    // the Secretaría de Estado de Migraciones criterion for entrepreneurs.
    // NOT the €34,188 (200% SMI) in circulation: that is the teleworker rule
    // of art. 74 bis. The law names no figure, and no minimum investment.
    yearlyFunds: { amount: 7200, currency: 'EUR', perFounder: true, note: '۶۰۰ یورو در ماه (۱۰۰٪ IPREM)؛ ۹۰۰ برای زوج و ۳۰۰ برای هر نفر بیشتر' },
    unscored: [
      'گزارش موافق ENISA: نوآورانه و/یا دارای منفعت اقتصادی ویژه برای اسپانیا',
      'منابع مالی باید شخصی باشد؛ پرونده‌ی امن کل اقامت سه‌ساله را پوشش می‌دهد',
      'تابعیت پس از ده سال و بدون تابعیت دوگانه با ایران',
    ],
    updated: '2026-10-29',
    source: 'https://www.inclusion.gob.es/web/unidadgrandesempresas/emprendedores',
  },
  {
    key: 'bulgaria',
    name: 'ویزای استارتاپ بلغارستان',
    href: '/europe/bulgaria',
    // Ordinance art. 10: the certificate names the applicant and up to two
    // more team members.
    founders: { min: 1, max: 3 },
    // NOT a yearly figure: a one-off balance of three monthly minimum wages
    // (€620.20 in 2026) held for 30 consecutive days before applying. Kept in
    // this field because it is the closest; the note says what it is. The
    // BGN 100,000 (€51,129) in circulation is optional, one point each.
    yearlyFunds: { amount: 1861, currency: 'EUR', perFounder: true, note: '۱٬۸۶۰٫۶۰ یورو یک‌باره (سه حداقل دستمزد ۲۰۲۶)، ۳۰ روز پیاپی پیش از درخواست' },
    unscored: [
      'دست‌کم ۸ امتیاز از ۱۴ در شش معیار؛ بیزینس‌پلن تا ۵ امتیاز',
      'امضای الکترونیکی واجد شرایط (eIDAS) برای ثبت درخواست',
      'پس از ویزای D، دست‌کم ۵۰٪ سهم در شرکت بلغاری',
    ],
    updated: '2026-10-29',
    source: 'https://www.mig.government.bg/3263-issuance-of-a-sertificate-for-a-high-tech-and-or-innovative-project-startup-visa/?lang=en',
  },
  {
    key: 'belgium',
    name: 'مجوز نوآوری و استارتاپ فلاندرز (بلژیک)',
    href: '/europe/belgium',
    yearlyFunds: { amount: 28905, currency: 'EUR', perFounder: true, note: '۱۱۰٪ حداقل دستمزد: ۲٬۴۰۸٫۷۹ یورو در ماه از آوریل ۲۰۲۶، برای هر دارنده‌ی کارت' },
    unscored: [
      'مدرک تحصیلی دست‌کم سطح ۴ (معادل دیپلم)',
      'یکی از سه معیار ارزش نوآورانه؛ برای مسیر ۳۰ روزه نامه‌ی همکاری یک Access Point تأییدشده',
      'سرمایه‌ی ثابت فقط در دسته‌ی ارزش اقتصادی (۲۲٬۸۳۸ یورو)، نه در دسته‌ی نوآورانه',
      'کارت شخصی است: هر بنیان‌گذار پرونده، هزینه و معاش خودش',
    ],
    updated: '2026-11-05',
    source: 'https://www.vlaanderen.be/en/working-enterprise-and-investment/working/professional-card-for-foreign-entrepreneurs/requirements-for-a-professional-card',
  },
  {
    key: 'turkey',
    name: 'تک‌ویزای ترکیه',
    href: '/turkey-tech-visa',
    // The cap is DERIVED, not invented: if every foreign partner must hold at
    // least 20% of the shares, at most five of them can hold any. The guide's
    // "teams of three" is practice; five is what the rule actually permits,
    // and this table is about rules.
    founders: { min: 1, max: 5 },
    // Contributed share capital per foreign partner under the general Turkish
    // work-permit rules, not a programme-specific threshold — which is exactly
    // why founders meet it late. Waived when the partner's capital share is
    // USD 100,000 or more.
    investment: { amount: 500000, currency: 'TRY' },
    unscored: [
      'تأیید کمیته‌ی داوران تکنوپارک',
      'حداقل ۲۰ درصد سهم برای هر شریک خارجی',
      // Deliberately named rather than silently absent. Türkiye is the one
      // route here with no published product-stage bar, and saying nothing
      // let the calculator imply an idea-stage founder clears everything.
      'مرحله‌ی محصول: آستانه‌ی اعلام‌شده‌ای ندارد و کمیته آن را قضاوت می‌کند. ایده‌ی صرف رد می‌شود، اما برخلاف استونی، MVP هم شرط رسمی نیست',
      'قاعده‌ی پنج کارمند ترک به ازای هر خارجی از ماه هفتم — معافیت کامل تأیید نشده است',
    ],
    updated: '2026-09-09',
    source: 'https://turkiyetechvisa.gov.tr/',
  },
  {
    key: 'bc',
    name: 'کارآفرینی بریتیش کلمبیا (مسیر پایه)',
    href: '/pnp/bc',
    netWorth: { amount: 600000, currency: 'CAD' },
    investment: { amount: 200000, currency: 'CAD' },
    clb: 4,
    unscored: [
      'مسیر منطقه‌ای: دارایی ۳۰۰ هزار و سرمایه‌گذاری ۱۰۰ هزار دلار، فقط بیرون از مترو ونکوور و با معرفی‌نامه‌ی جامعه',
      'دست‌کم ۱۱۵ امتیاز از ۲۰۰ و ۴۰ امتیاز از ۸۰ طرح کسب‌وکار',
      '۳ سال مالک‌مدیر یا ۴ سال مدیر ارشد در ۱۰ سال اخیر',
      'ایجاد دست‌کم یک شغل تمام‌وقت ظرف ۴۲۰ روز',
      '۱۸ تا ۲۰ ماه اداره‌ی فعال با مجوز کار، با ۷۵ درصد حضور در استان',
    ],
    updated: '2026-11-01',
    source: 'https://www.welcomebc.ca/immigrate-to-b-c/for-entrepreneurs-and-businesses',
  },
  {
    key: 'new-brunswick',
    name: 'کارآفرینی نیوبرانزویک',
    href: '/pnp/new-brunswick',
    netWorth: { amount: 500000, currency: 'CAD' },
    investment: { amount: 150000, currency: 'CAD' },
    age: { min: 19, max: 59 },
    clb: 4,
    unscored: ['دست‌کم ۶۵ امتیاز از ۱۰۰ در سیستم EOI', 'ایجاد دست‌کم یک شغل تمام‌وقت', '۲ سال سابقه‌ی مالکیت یا مدیریت ارشد در ۵ سال اخیر'],
    updated: '2026-10-12',
    source: 'https://www.gnb.ca/en/topic/family-home-community/immigration/provincial-nominee-program/business-immigration-stream.html',
  },
  {
    key: 'nova-scotia',
    name: 'کارآفرینی نوااسکوشیا',
    href: '/pnp/nova-scotia',
    netWorth: { amount: 600000, currency: 'CAD' },
    investment: { amount: 150000, currency: 'CAD' },
    clb: 5,
    unscored: ['خارج از منطقه‌ی شهری هلیفکس: دارایی ۴۰۰ هزار و سرمایه‌گذاری ۱۰۰ هزار دلار', 'حداقل یک‌سوم مالکیت', 'یک سال اداره‌ی فعال با مجوز کار، پیش از نامزدی'],
    updated: '2026-10-12',
    source: 'https://liveinnovascotia.com/entrepreneur',
  },
];

export type Applicant = {
  /** Total net worth, in Canadian dollars. */
  netWorthCad: number;
  /** What the reader can actually move and invest, in Canadian dollars. */
  investableCad: number;
  founders: number;
  age: number;
  /** Best CLB band across the four skills. */
  clb: number;
  venture: 'idea' | 'mvp' | 'revenue';
};

export type CheckStatus = 'pass' | 'fail';
export type Check = {
  label: string;
  status: CheckStatus;
  detail?: string;
  /** Money checks only, in Canadian dollars: what the reader has and what the route asks. */
  money?: { have: number; need: number };
};
export type Verdict = 'clears' | 'close' | 'not-yet';
export type Assessment = {
  rule: Rule;
  verdict: Verdict;
  checks: Check[];
  /** Conditions the calculator deliberately does not score. */
  unscored: string[];
};

const toCad = (amount: number, currency: Currency) => Math.round(amount * RATES_TO_CAD[currency]);
const VENTURE_ORDER = { idea: 0, mvp: 1, revenue: 2 } as const;

/** Measure one applicant against one route. Pure — no formatting, no I/O. */
export function assess(rule: Rule, a: Applicant): Assessment {
  const checks: Check[] = [];

  if (rule.founders?.min !== undefined) {
    checks.push({
      label: 'تعداد بنیان‌گذاران',
      status: a.founders >= rule.founders.min ? 'pass' : 'fail',
      detail: `دست‌کم ${rule.founders.min} نفر`,
    });
  }
  if (rule.founders?.max !== undefined) {
    checks.push({
      label: 'سقف بنیان‌گذاران',
      status: a.founders <= rule.founders.max ? 'pass' : 'fail',
      detail: `حداکثر ${rule.founders.max} نفر`,
    });
  }
  if (rule.netWorth) {
    const need = toCad(rule.netWorth.amount, rule.netWorth.currency);
    checks.push({
      label: 'دارایی خالص',
      status: a.netWorthCad >= need ? 'pass' : 'fail',
      detail: `دست‌کم ${need.toLocaleString('en-US')} دلار کانادا`,
      money: { have: a.netWorthCad, need },
    });
  }
  if (rule.investment) {
    const need = toCad(rule.investment.amount, rule.investment.currency);
    checks.push({
      label: 'سرمایه‌گذاری',
      status: a.investableCad >= need ? 'pass' : 'fail',
      detail: `دست‌کم ${need.toLocaleString('en-US')} دلار کانادا`,
      money: { have: a.investableCad, need },
    });
  }
  if (rule.yearlyFunds) {
    const per = rule.yearlyFunds.perFounder ? Math.max(1, a.founders) : 1;
    const need = toCad(rule.yearlyFunds.amount, rule.yearlyFunds.currency) * per;
    checks.push({
      label: 'تمکن مالی یک سال',
      status: a.investableCad >= need ? 'pass' : 'fail',
      detail: `حدود ${need.toLocaleString('en-US')} دلار کانادا${rule.yearlyFunds.note ? ` — ${rule.yearlyFunds.note}` : ''}`,
      money: { have: a.investableCad, need },
    });
  }
  if (rule.age) {
    checks.push({
      label: 'سن',
      status: a.age >= rule.age.min && a.age <= rule.age.max ? 'pass' : 'fail',
      detail: `${rule.age.min} تا ${rule.age.max} سال`,
    });
  }
  if (rule.clb !== undefined) {
    checks.push({ label: 'زبان', status: a.clb >= rule.clb ? 'pass' : 'fail', detail: `حداقل CLB ${rule.clb}` });
  }
  if (rule.venture) {
    checks.push({
      label: 'مرحله‌ی محصول',
      status: VENTURE_ORDER[a.venture] >= VENTURE_ORDER[rule.venture] ? 'pass' : 'fail',
      detail: rule.venture === 'mvp' ? 'MVP الزامی است' : 'درآمد لازم است',
    });
  }

  const failed = checks.filter((c) => c.status === 'fail').length;
  const verdict: Verdict = failed === 0 ? 'clears' : failed === 1 ? 'close' : 'not-yet';
  return { rule, verdict, checks, unscored: rule.unscored ?? [] };
}

/** Every route, best first, so a reader sees where they actually stand. */
export function assessAll(a: Applicant): Assessment[] {
  const rank = { clears: 0, close: 1, 'not-yet': 2 } as const;
  return RULES.map((r) => assess(r, a)).sort((x, y) => rank[x.verdict] - rank[y.verdict]);
}
