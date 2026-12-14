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
