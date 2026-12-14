// ============================================================================
// content/fa/silk-road-labels.ts
// Short interface labels the website v2 (C04 Silk Road) programme page
// (template 03) needs and no live content file holds. ONE place, so Farjad
// can approve or change every one of them here.
//
// Status (spec design/silk-road/specs/03-programme-page.md §9):
//   · AWAITING APPROVAL — shipped as written until changed. Each is a label,
//     not a claim: no figure, date, status or promise.
//   · HELD — not rendered until approved (`show: false`).
// Everything else on the programme page is live copy from content/fa/*.ts.
// ============================================================================

export const programmeLabels = {
  /** Hero ghost button → the first steps stop. Stitch «دیدن مراحل». AWAITING APPROVAL. */
  seeSteps: 'دیدن مراحل',

  /** Self-check paper heading (h3 inside the «شرایط» stop). Stitch. AWAITING APPROVAL. */
  paperTitle: 'تیم شما چه چیزهایی آماده کرده؟',
  /**
   * Note under the self-check. Stitch, edited: the live tool gives a verdict,
   * so «امتیازی محاسبه نمی‌کند» would be false. AWAITING APPROVAL.
   */
  paperNote: 'این بخش فقط برای مرور خودتان است و پاسخ‌ها جایی ذخیره یا ارسال نمی‌شوند.',

  /** Manuscript heading (h3 inside the «نقش ما» stop). Stitch. AWAITING APPROVAL. */
  manuscriptTitle: 'خروجی کار با ویزارودز',
  /** Manuscript badge. A positioning claim. HELD (open question 5). */
  manuscriptBadge: { show: false, text: 'پشتیبانی کسب‌وکار (نه مدارک رسمی ویزا)' },

  /** Stamp words when no live label fits (lib/nav.ts uses «متوقف» and «باز نیست»). */
  stamp: {
    paused: 'متوقف',
    closed: 'باز نیست',
    /** Closures that apply to the Iranian passport (Israel, O-1A, E-2): the live status wording. AWAITING APPROVAL. */
    closedPassport: 'برای پاسپورت ایرانی باز نیست',
  },

  /** Sources block: the luggage tag's date stamp prefix (live wording of the hero byline). */
  sourcesStamp: 'آخرین بازبینی',
  /** Hidden suffix of every external source link, for screen readers. */
  newWindow: '(در پنجره‌ی تازه)',
} as const;

/**
 * Templates 02 (country overview) and 04 (specialist guide): interface labels
 * only (specs 02 §9 and 04 §9). AWAITING APPROVAL, each one a label, not a
 * claim. Section titles, figures and every sentence stay live content.
 */
export const specialistLabels = {
  /** Masthead itinerary card (live wording of the guide hero card). */
  itinerary: 'مسیر شما در این صفحه',
  /** Section bar: aria-label, and the contact links at its end (live SectionNav wording). */
  sectionNav: 'بخش‌های این صفحه',
  askTelegram: 'در تلگرام بپرسید',
  whatsapp: 'واتساپ',

  /** Fee estimator (spec 04 §9, Stitch interface labels). */
  fees: {
    controls: 'اعضای پرونده',
    principal: 'متقاضی اصلی',
    principalFixed: '۱ نفر (ثابت)',
    partner: 'همسر یا شریک',
    no: 'خیر',
    yes: 'بله',
    children: 'فرزندان',
    fewer: 'یک فرزند کمتر',
    more: 'یک فرزند بیشتر',
    receipt: 'رسید هزینه‌های دولتی',
    lineChildren: (n: string) => `فرزندان (${n} نفر)`,
    total: 'جمع',
    biometrics: 'بیومتریک',
    totalWithBiometrics: 'جمع با بیومتریک',
    outside: 'بیرون از این رسید',
    readOn: 'نرخ‌های رسمی IRCC، خوانده‌شده در',
    sourceLink: 'فهرست هزینه‌های IRCC',
    stickyTotal: 'جمع',
  },

  /** Settlement-funds band (spec 04 §5.5). */
  funds: {
    select: 'اندازه‌ی خانواده',
    person: (n: string) => `${n} نفر`,
    beyond: (n: string, extra: string) => `${n} نفر (۷ + ${extra} نفر اضافه)`,
    result: 'تمکن لازم',
    tableCaption: 'جدول تمکن مالی IRCC بر اساس اندازه‌ی خانواده، به دلار کانادا',
    colSize: 'اندازه‌ی خانواده',
    colAmount: 'تمکن لازم',
    extraRow: 'هر نفر اضافه پس از هفت نفر',
    updated: 'به‌روزرسانی جدول IRCC:',
  },

  /** Comparison cards (spec 04 §5.7). */
  compare: {
    minimum: 'حداقل سرمایه‌گذاری',
    region: 'سه نوع سازمان تأییدشده',
  },

  /** Next links (spec 04 §6). */
  next: { csv: 'راهنماهای ویزای استارتاپ کانادا', usa: 'راهنماهای آمریکا' },

  /** Country overview (spec 02 §9). */
  country: {
    /** Hero ghost → #routes (replaces the held comparison drawer). */
    seeRoutes: 'مسیرها را ببینید',
    /** Route accordion title on /fa/usa (spec 02 open question 1: Stitch). */
    routesTitle: 'کدام مسیر را می‌خواهید بشناسید؟',
    snapshot: 'خلاصه‌ی مسیر',
    open: 'باز کردن',
    preview: 'پیش‌نمایش',
  },
} as const;
