// ============================================================================
// components/silk-road/contact/words.ts
// The only new strings on /fa/contact v2; everything else is content/fa/contact.ts.
// ============================================================================
export const contactWords = {
  /** live nav wording. */
  crumb: 'تماس',
  /** new, sr-only (spec 22 §3): heading over the six channel cards. */
  channelsHeading: 'راه‌های تماس',
  /** new (spec 22 §5.4): resets the form after a sent message. */
  again: 'ارسال پیام دیگر',
  /** new (spec 22 §3, the boundary card's tag). */
  boundaryTag: 'مرز روشن خدمات',
  /** new (spec 22 §5.6): link under the calendar to the full booking page. */
  fullBooking: 'صفحه‌ی کامل رزرو',
  /** new (15 Dec 2026, awaiting Farjad's approval): the booking spotlight under the hero. */
  bookingKicker: 'پیشنهاد ما برای شروع',
  bookingFacts: ['۶۰ دقیقه، رایگان', 'آنلاین در Google Meet', 'زمان را خودتان انتخاب می‌کنید'],
  bookingCta: 'انتخاب زمان جلسه',
} as const;
