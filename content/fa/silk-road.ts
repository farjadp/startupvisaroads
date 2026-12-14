// ============================================================================
// content/fa/silk-road.ts
// Copy and data that the website v2 (C04 Silk Road) home and shell need and
// that no existing content file holds. Everything else on the v2 home reads
// content/fa/home.ts, content/fa/team.ts, content/team.ts and lib/nav.ts.
//
// Only wording Farjad approved on 13 Dec 2026 is here
// (design/silk-road/specs/home-and-shell.md §4‌الف and §5):
//   · hero secondary button «گفت‌وگو با تیم» → /contact (team page CTA label)
//   · CTA band title and its two buttons
//   · team section «همهٔ اعضای تیم» → /team
// Wording that still waits for his approval (folder outputs, a guarantee FAQ,
// a fourth step, a new routes heading) is deliberately absent.
// ============================================================================
import type { FaCta } from '@/lib/fa/content';
import { page as team } from './team';

/** The gold band above the footer on every Persian page when v2 is on. */
export const ctaBand: { title: string; primary: FaCta; secondary: FaCta } = {
  title: 'آمادگی استارتاپ خود را بسنجید',
  primary: { label: 'ارزیابی رایگان مسیر', href: '/which-path' },
  secondary: { label: 'رزرو جلسه مشاوره', href: '/book-meeting' },
};

/** Hero secondary action: the team decision replaces «گفت‌وگو با فرجاد (تلگرام)». */
export const heroSecondary: FaCta = team.hero.cta;

/** Team section actions. The first is the team page's own CTA. */
export const teamActions: { talk: FaCta; all: FaCta } = {
  talk: team.hero.cta,
  all: { label: 'همهٔ اعضای تیم', href: '/team' },
};

/** Alt text for the photographs the v2 home uses (public/fa/img/*.webp). */
export const imageAlt = {
  home: 'کیف سفر سرمه‌ای با برچسب زرد روی سکوی ایستگاه قطار',
  about: 'اتاقی آرام با یک صندلی، گیاه و نور آفتاب روی دیوار',
  whichPath: 'جاده‌ای خاکی میان دو دیوار سنگی در مه',
} as const;

/**
 * Strings the live home page (components/fa/FaHome.tsx) writes inline,
 * moved here verbatim so the v2 components hold no copy. Not new wording.
 */
export const liveHome = {
  faqHeading: 'پرسش‌های رایج',
  faqAll: { label: 'همه‌ی سؤالات متداول', href: '/faq' } as FaCta,
  videos: {
    heading: 'از یوتیوب فرجاد',
    intro:
      'آخرین وبینار درباره‌ی کشورهای دارای ویزای استارتاپ، مسیر شش‌ماهه‌ی نیوبرانزویک، و اینکه چطور یک استارتاپ برای مهاجرت می‌سازیم.',
    ids: ['cXAWOW-Wdco', 'Fl1Q7gUU06A', 'qODv_KLFGbk'],
  },
} as const;

/**
 * One destination strip in the home page atlas.
 *
 * `image` is a key of public/fa/img/<key>.webp — the licensed Pexels photos
 * the Persian guides already use (credits in public/fa/img/credits.json),
 * plus two public-domain Wikimedia Commons photos added 14 Dec 2026 for the
 * UK (Westminster) and the USA (the Capitol): the usa-eb2-niw*.webp files are
 * generated interiors, not the United States. `imageAlt` describes it
 * («‹جا›، ‹شهر›، ‹کشور›»). Without an image the strip keeps the navy gradient.
 *
 * `statusFrom` names the lib/nav.ts link whose status tag the strip shows, so
 * the atlas and the header can never disagree (Canada shows the paused
 * federal Start-up Visa while its strip links to the provincial routes).
 */
export type AtlasDestination = {
  key: string;
  name: string;
  href: string;
  statusFrom?: string;
  image?: string;
  imageAlt?: string;
};

/** Stitch's fifteen destinations, in Stitch's order. Every href is in FA_PATHS. */
export const atlasDestinations: AtlasDestination[] = [
  { key: 'denmark', name: 'دانمارک', href: '/europe/denmark', image: 'denmark', imageAlt: 'بندر نی‌هاون، کپنهاگ، دانمارک' },
  { key: 'netherlands', name: 'هلند', href: '/europe/netherlands', image: 'netherlands', imageAlt: 'خانه‌های باریک کنار کانال، آمستردام، هلند' },
  { key: 'finland', name: 'فنلاند', href: '/europe/finland', image: 'finland', imageAlt: 'کلیسای جامع هلسینکی، فنلاند' },
  { key: 'estonia', name: 'استونی', href: '/europe/estonia', image: 'estonia', imageAlt: 'خیابانی سنگ‌فرش در شهر قدیم تالین، استونی' },
  { key: 'italy', name: 'ایتالیا', href: '/europe/italy', image: 'italy', imageAlt: 'چشم‌انداز فلورانس و رود آرنو، ایتالیا' },
  { key: 'spain', name: 'اسپانیا', href: '/europe/spain', image: 'spain', imageAlt: 'ساختمان متروپلیس در خیابان گران‌ویا، مادرید، اسپانیا' },
  { key: 'belgium', name: 'بلژیک', href: '/europe/belgium', image: 'belgium', imageAlt: 'افق آنتورپ با کلیسای جامع بانوی ما، بلژیک' },
  { key: 'bulgaria', name: 'بلغارستان', href: '/europe/bulgaria', image: 'bulgaria', imageAlt: 'گنبدهای کلیسای جامع الکساندر نوسکی، صوفیه، بلغارستان' },
  { key: 'uk', name: 'بریتانیا', href: '/uk/innovator-founder', image: 'uk', imageAlt: 'ساختمان پارلمان و برج بیگ‌بن از آن سوی پل وست‌مینستر و رود تیمز، لندن، بریتانیا' },
  { key: 'canada', name: 'کانادا', href: '/pnp', statusFrom: '/canada-startup-visa', image: 'pnp', imageAlt: 'دریاچه‌ای مه‌گرفته در پارک ملی بنف، آلبرتا، کانادا' },
  { key: 'usa', name: 'آمریکا', href: '/usa', image: 'usa', imageAlt: 'نمای غربی ساختمان کنگره‌ی آمریکا (کاپیتول)، واشنگتن دی‌سی، آمریکا' },
  { key: 'chile', name: 'شیلی', href: '/start-up-chile', image: 'chile', imageAlt: 'افق سانتیاگو با رشته‌کوه آند، شیلی' },
  { key: 'turkey', name: 'ترکیه', href: '/turkey-tech-visa', image: 'turkey', imageAlt: 'افق استانبول کنار بسفر، ترکیه' },
  { key: 'australia', name: 'استرالیا', href: '/australia', image: 'australia', imageAlt: 'خانهٔ اپرا و پل بندر سیدنی در غروب، استرالیا' },
  { key: 'israel', name: 'اسرائیل', href: '/israel', statusFrom: '/israel', image: 'israel', imageAlt: 'افق تل‌آویو و ساحل سنگی، اسرائیل' },
];

/** Interface words for the v2 home that carry no claim (control labels). */
export const ui = {
  atlasLabel: 'مقصدها',
  /** Prefix of the guide link in an open atlas strip: «راهنمای ویزای استارتاپ دانمارک» (see lib/silk-road/atlas.ts). */
  guidePrefix: 'راهنمای',
  folderLabel: 'خدمات',
  teamListLabel: 'اعضای تیم',
  journalCover: 'مجله',
  socialLabel: 'شبکه‌های اجتماعی',
  /** Hero motion toggle (aria-pressed): pauses the slow zoom and the travelling dot. */
  motionPause: 'توقف حرکت',
  motionResume: 'ادامهٔ حرکت',
  /** First focusable element of the v2 shell; targets <main id="main-content">. */
  skipToContent: 'رفتن به محتوای اصلی',
  /** Label of the compact contact row in the gold band (inner pages). */
  contactRowLabel: 'راه‌های تماس',
  phone: 'تماس',
  whatsapp: 'واتساپ',
  telegramSupport: 'پشتیبانی در تلگرام',
  telegram: 'تلگرام',
  telegramChannel: 'کانال تلگرام',
  /** v2 footer: contact row, address, legal line. The old footer keeps messages/fa.json. */
  footerContactLabel: 'راه‌های تماس',
  footerPhoneLabel: 'تلفن و واتساپ',
  footerEmailLabel: 'ایمیل',
  footerTelegramSupportShort: 'پشتیبانی',
  footerTelegramChannelShort: 'کانال',
  footerOfficeLabel: 'دفتر',
  footerOffice: 'منطقه‌ی مالی تورنتو، انتاریو، کانادا',
  footerAppsLabel: 'اپ VisaRoads',
  footerLegalLabel: 'اطلاعات حقوقی',
  /** Copyright line: the year is filled in, in Persian digits. VisaRoads Inc. is one word (memory: company-entities). */
  /** v2 disclaimer: messages/fa.json Footer.disclaimer_body with the first sentence aligned to the copyright line (Farjad, 14 Dec 2026). Rest verbatim. */
  footerDisclaimer:
    'VisaRoads Inc.‎ یکی از شرکت‌های Ashavid Inc.‎ است و در حوزه‌ی توسعه‌ی بین‌المللی و آماده‌سازی استارتاپ‌ها مشاوره‌ی کسب‌وکار می‌دهد. ما وکیل مهاجرت یا مشاور رسمی مهاجرت (RCIC) نیستیم و مشاوره‌ی حقوقی یا نمایندگی پرونده‌ی مهاجرتی ارائه نمی‌دهیم. خدمات ما محدود است به تدوین بیزینس‌پلن، مدل مالی، تحقیق بازار و ساختاردهی شرکت. تمام مراحل حقوقی، ثبت درخواست ویزا و فرم‌های دولتی باید توسط وکیل مهاجرت دارای پروانه یا مشاور رسمی مهاجرت انجام شود. ما هیچ تضمینی برای صدور ویزا نمی‌دهیم؛ این تصمیم منحصراً در اختیار مقامات دولتی مربوطه است.',
  footerOwnership: 'یکی از شرکت‌های Ashavid Inc.، ثبت‌شده در انتاریوی کانادا',
} as const;
