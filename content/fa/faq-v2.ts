// ============================================================================
// content/fa/faq-v2.ts
// What /fa/faq adds in website v2 (spec 23), on top of content/fa/faq.ts,
// whose text v1 still renders unchanged. Nothing here edits a live answer
// except `v2Brand`, which the coordinator asked for (spec 23 Q4): the old
// brand line becomes the legal-reviewed naming in v2 only.
// Every string below is new: «در انتظار تأیید فرشاد».
// ============================================================================

/** Chip label per live group, in faq.ts group order (spec 23 §9). */
export const FAQ_GROUP_SHORT = [
  'استارتاپ ویزای کانادا',
  'اروپا',
  'آتلانتیک کانادا',
  'هزینه‌ها',
  'مدارک و ایرانی‌ها',
  'برنامه‌های استانی',
  'EB-2 NIW',
  'درباره‌ی ما',
] as const;

/** Stable Latin ids for deep links, one per question, in faq.ts order. */
export const FAQ_IDS: readonly (readonly string[])[] = [
  ['suv-what', 'suv-paused', 'suv-pilot', 'suv-legit', 'suv-capital', 'suv-filed', 'suv-designated-org', 'suv-language', 'suv-cofounders', 'suv-work-permit', 'suv-startup-fails'],
  ['europe-countries', 'finland-conditions', 'denmark-how', 'netherlands-conditions', 'estonia-timeline', 'europe-which'],
  ['nb-conditions', 'ns-conditions', 'atlantic-timeline', 'atlantic-visit'],
  ['suv-total-cost', 'ircc-fees', 'incubator-cost', 'scam-fees', 'ircc-pay-from-iran'],
  ['suv-documents', 'certified-translation', 'suv-funds', 'funds-under-sanctions', 'biometrics-iranians'],
  ['pnp-what', 'pnp-vs-suv', 'pnp-min-investment', 'pnp-best-province'],
  ['niw-what', 'niw-iranians', 'niw-vs-eb1a', 'niw-phd'],
  ['what-we-do', 'not-a-lawyer', 'mentorship', 'service-fees', 'contact-us', 'where-to-start'],
];

/**
 * The six hub answers a programme page repeats (spec 23 §1): visible here
 * with a link to the guide, left out of this page's FAQPage.
 */
export const FAQ_GUIDE_LINKS: Record<string, { href: string; label: string }> = {
  'suv-paused': { href: '/canada-startup-visa', label: 'راهنمای ویزای استارتاپ کانادا' },
  'suv-cofounders': { href: '/canada-startup-visa', label: 'راهنمای ویزای استارتاپ کانادا' },
  'ircc-pay-from-iran': { href: '/canada-startup-visa/cost', label: 'راهنمای هزینه‌ی ویزای استارتاپ کانادا' },
  'niw-iranians': { href: '/usa-eb2-niw', label: 'راهنمای EB-2 NIW' },
  'niw-vs-eb1a': { href: '/usa-eb2-niw', label: 'راهنمای EB-2 NIW' },
  'niw-phd': { href: '/usa-eb2-niw', label: 'راهنمای EB-2 NIW' },
};

/** Spec 23 Q3: the services-fee answer points at the published prices. */
export const FAQ_PRICING_LINK: Record<string, { href: string; label: string }> = {
  'service-fees': { href: '/pricing', label: 'تعرفه‌ها و مراحل پرداخت' },
};

/**
 * Spec 23 Q4, coordinator's call (15 Dec 2026): the old brand «Startup Visa
 * Roads» and «محصولی از Ashavid در تورنتو» give way to the footer's
 * legal-reviewed naming. Applied to visible text and FAQPage alike, v2 only.
 */
export function v2Brand(text: string): string {
  return text
    .replace('محصولی از Ashavid در تورنتو است', 'VisaRoads Inc.، یکی از شرکت‌های Ashavid Inc.، است')
    .replace(/Startup Visa Roads/g, 'ویزارودز');
}

export const faqV2Labels = {
  boundaryKicker: 'شفافیت قبل از درخواست',
  boundaryTitle: 'اگر پاسخ یک مسیر برای شما مناسب نیست، همان را صریح می‌گوییم.',
  reviewed: 'آخرین بازبینی:',
  navLabel: 'جست‌وجو در پرسش‌ها',
  searchLabel: 'در پرسش‌ها جست‌وجو کنید',
  placeholder: 'مثلاً تمکن مالی، استونی یا مجوز کار',
  chipsLegend: 'دسته‌ی پرسش‌ها',
  all: 'همه',
  count: (n: string) => `${n} پرسش`,
  countOf: (n: string, total: string) => `${n} پرسش از ${total}`,
  clear: 'پاک کردن جست‌وجو و فیلتر',
  noscript: 'جست‌وجو و فیلتر به جاوااسکریپت نیاز دارد؛ همه‌ی پرسش‌ها پایین همین صفحه‌اند.',
  /** live h2 (FaPageLayout), not new. */
  listHeading: 'سؤالات متداول',
  emptyTitle: 'پرسشی با این عبارت پیدا نشد',
  emptyBody: 'عبارت را کوتاه‌تر کنید یا دسته را روی «همه» بگذارید. اگر سؤالتان این‌جا نیست، در تلگرام بپرسید؛ سؤال‌های خوب به این صفحه اضافه می‌شوند.',
  emptyTelegram: 'پرسیدن در تلگرام',
  fullAnswer: (guide: string) => `پاسخ کامل در ${guide}`,
  copyLink: 'کپی پیوند این پرسش',
  copied: 'پیوند کپی شد',
  copyFailed: 'پیوند را کپی کنید',
  newTab: ' (در پنجره‌ی تازه)',
  startTitle: 'از کجا شروع کنم؟',
  start: [
    { label: 'هنوز مسیرم را نمی‌دانم', href: '/which-path' },
    { label: 'سؤال مشخص درباره‌ی تیم و ایده دارم', href: '/book-meeting' },
    { label: 'برای همکاری سازمانی آمده‌ام', href: '/partners' },
  ],
  /** the live aside's Telegram line (FaPageLayout). */
  askTelegram: 'سؤال دارید؟ در تلگرام بپرسید',
  boundaryNote: 'پاسخ‌ها بر اساس دامنه‌ی خدمات فعلی نوشته شده‌اند؛ شرایط برنامه‌های مهاجرتی ممکن است تغییر کند و باید از منبع رسمی بررسی شوند.',
  /** live (FaPageLayout closing h2), not new. */
  closingTitle: 'هنوز مطمئن نیستید این مسیر برای شماست؟',
} as const;
