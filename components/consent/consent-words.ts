// ============================================================================
// components/consent/consent-words.ts — the cookie banner's copy, en + fa.
// Keep it true to lib/consent.ts and the privacy pages' cookie sections.
// ============================================================================

export type ConsentWords = {
  region: string;
  title: string;
  body: string;
  more: string;
  accept: string;
  reject: string;
  settings: string;
};

export const CONSENT_WORDS: Record<'fa' | 'en', ConsentWords> = {
  fa: {
    region: 'انتخاب کوکی‌ها',
    title: 'کوکی‌های آماری و تبلیغاتی',
    body: 'کوکی‌های ضروری سایت همیشه فعال‌اند. اگر اجازه بدهید، گوگل آنالیتیکس برای آمار بازدید و پیکسل تبلیغاتی OpenAI برای سنجش نتیجه‌ی تبلیغات هم بارگذاری می‌شوند. بدون اجازه‌ی شما هیچ‌کدام بارگذاری نمی‌شود و سایت کامل کار می‌کند.',
    more: 'جزئیات در سیاست حریم خصوصی',
    accept: 'اجازه می‌دهم',
    reject: 'فقط ضروری',
    settings: 'تنظیمات کوکی',
  },
  en: {
    region: 'Cookie choice',
    title: 'Analytics and advertising cookies',
    body: 'Cookies the site needs to work are always on. With your permission we also load Google Analytics, for visit statistics, and the OpenAI Ads pixel, to measure our ads. Without it neither loads, and the site works in full.',
    more: 'Details in the Privacy Policy',
    accept: 'Allow',
    reject: 'Essential only',
    settings: 'Cookie settings',
  },
};
