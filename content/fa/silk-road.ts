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
  secondary: { label: 'رزرو جلسه مشاوره', href: '/contact' },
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
 * `image` is the drop-in point for the city photographs the spec asks for
 * (§4, open question 4). Until licensed photos exist it stays undefined and
 * the strip draws a navy gradient with the country name. Set it to a key of
 * public/fa/img/<key>.webp to show a photo; `imageAlt` must then describe it
 * («‹شهر›، ‹کشور›»).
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
  { key: 'denmark', name: 'دانمارک', href: '/europe/denmark' },
  { key: 'netherlands', name: 'هلند', href: '/europe/netherlands' },
  { key: 'finland', name: 'فنلاند', href: '/europe/finland' },
  { key: 'estonia', name: 'استونی', href: '/europe/estonia' },
  { key: 'italy', name: 'ایتالیا', href: '/europe/italy' },
  { key: 'spain', name: 'اسپانیا', href: '/europe/spain' },
  { key: 'belgium', name: 'بلژیک', href: '/europe/belgium' },
  { key: 'bulgaria', name: 'بلغارستان', href: '/europe/bulgaria' },
  { key: 'uk', name: 'بریتانیا', href: '/uk/innovator-founder' },
  { key: 'canada', name: 'کانادا', href: '/pnp', statusFrom: '/canada-startup-visa' },
  { key: 'usa', name: 'آمریکا', href: '/usa' },
  { key: 'chile', name: 'شیلی', href: '/start-up-chile' },
  { key: 'turkey', name: 'ترکیه', href: '/turkey-tech-visa' },
  { key: 'australia', name: 'استرالیا', href: '/australia' },
  { key: 'israel', name: 'اسرائیل', href: '/israel', statusFrom: '/israel' },
];

/** Interface words for the v2 home that carry no claim (control labels). */
export const ui = {
  atlasLabel: 'مقصدها',
  /** Prefix of the guide link in an open atlas strip: «راهنمای دانمارک». */
  guidePrefix: 'راهنمای',
  folderLabel: 'خدمات',
  teamListLabel: 'اعضای تیم',
  journalCover: 'مجله',
  socialLabel: 'شبکه‌های اجتماعی',
} as const;
