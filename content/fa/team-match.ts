// ============================================================================
// content/fa/team-match.ts
// Copy of the investor team-matching card and form on /fa/which-path
// (website v2, persona «سرمایه‌ای دارم…»). Used only with NEXT_PUBLIC_SITE_V2 on.
//
// // در انتظار تأیید فرشاد: every string in this file is new copy, drafted
// 14 Dec 2026. No figure is written here: the teams count, the countries and
// the reply time come from the admin settings (lib/team-match/settings.ts).
// ============================================================================
import { toPersianDigits as fa } from '@/lib/fa/format';
import type { V2Country } from '@/lib/routes-v2';
import type { Budget, English, Role, Skill, StepErrorKey, TeamMatchStatus, Timeline } from '@/lib/team-match/options';

/**
 * The honesty line, shown on the card. One constant so it can be edited.
 * Fact-checked 14 Dec 2026: on every route whose official page could be
 * opened, an active role is required; none says a passive investor qualifies.
 * Sources: TEAM_MATCH_SOURCES below.
 * // در انتظار تأیید فرشاد
 */
export const TEAM_MATCH_HONESTY =
  'طبق سایت‌های رسمی دانمارک، هلند، فنلاند، بریتانیا، اسپانیا و برنامه‌های کارآفرینی استان‌های کانادا (۲۰۲۶)، متقاضی باید در اداره‌ی شرکت نقش فعال داشته باشد و سهام‌داری یا تأمین مالیِ صرف کافی نیست؛ پیش از معرفی، نقش و سهم شما را با شرط همان کشور می‌سنجیم.';

/** The short version, inline under the «فقط سرمایه» choice. // در انتظار تأیید فرشاد */
export const TEAM_MATCH_HONESTY_SHORT = 'سهام‌داری یا تأمین مالیِ صرف در این مسیرها کافی نیست؛ نقش فعال لازم است.';

/** The official pages behind the honesty line, all checked on 2026-12-14. */
export const TEAM_MATCH_SOURCES_CHECKED = '2026-12-14';
export const TEAM_MATCH_SOURCES: { label: string; href: string }[] = [
  { label: 'startupdenmarkprogramme.dk', href: 'https://www.startupdenmarkprogramme.dk/' },
  { label: 'ind.nl', href: 'https://ind.nl/' },
  { label: 'startupinfinland.com', href: 'https://www.startupinfinland.com/' },
  { label: 'gov.uk (Appendix Innovator Founder)', href: 'https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-innovator-founder' },
  { label: 'boe.es (Ley 14/2013)', href: 'https://www.boe.es/buscar/act.php?id=BOE-A-2013-10074' },
  { label: 'gnb.ca', href: 'https://www2.gnb.ca/' },
  { label: 'liveinnovascotia.com', href: 'https://liveinnovascotia.com/' },
  { label: 'alberta.ca', href: 'https://www.alberta.ca/' },
];

/** Persian country names for the countries a startup route can be open in. */
export const COUNTRY_FA: Record<V2Country, string> = {
  CA: 'کانادا',
  US: 'آمریکا',
  DK: 'دانمارک',
  FI: 'فنلاند',
  EE: 'استونی',
  NL: 'هلند',
  IT: 'ایتالیا',
  TR: 'ترکیه',
  IL: 'اسرائیل',
  AE: 'امارات',
  AU: 'استرالیا',
  AT: 'اتریش',
  NO: 'نروژ',
  IE: 'ایرلند',
  SE: 'سوئد',
  ES: 'اسپانیا',
  BG: 'بلغارستان',
};

/** «فنلاند، هلند و اسپانیا» */
export function joinFa(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join('، ')} و ${items[items.length - 1]}`;
}

// در انتظار تأیید فرشاد
const teamMatchCount = (n: number, countries: string[]) => `الان ${fa(n)} تیم دنبال هم‌بنیان‌گذار سرمایه‌دارند${countries.length ? ` — ${joinFa(countries)}` : ''}.`;
const TEAM_COUNT_NEXT = 'پنج سؤال جواب بدهید تا اگر تیم مناسبی بود معرفی‌تان کنیم.';
const TEAM_FALLBACK = 'تیم‌هایی که با ما کار می‌کنند گاهی دنبال هم‌بنیان‌گذار سرمایه‌دارند. پنج سؤال جواب بدهید تا اگر تیم مناسبی بود معرفی‌تان کنیم.';

// در انتظار تأیید فرشاد
/** The privacy page linked after the consent sentence. /fa/privacy 301s to English, so the link says so. // در انتظار تأیید فرشاد */
export const TEAM_MATCH_PRIVACY = { label: 'سیاست حریم خصوصی (انگلیسی)', href: '/en/privacy' } as const;

export const teamMatch = {
  heading: 'می‌خواهید به یک تیم استارتاپی بپیوندید؟',
  /** Admin setting set: the count, then the countries when any are set. */
  count: (n: number, countries: string[]) => teamMatchCount(n, countries),
  /** Admin setting set: the line under the count. */
  countNext: TEAM_COUNT_NEXT,
  /** Admin setting unset or 0. */
  fallback: TEAM_FALLBACK,
  /** The card's lines for the admin settings: [count, next] when a number is set, else [fallback]. */
  lines: (teams: number | null, countries: string[]): string[] => (teams && teams > 0 ? [teamMatchCount(teams, countries), TEAM_COUNT_NEXT] : [TEAM_FALLBACK]),
  honesty: TEAM_MATCH_HONESTY,
  sources: 'منبع‌ها',
  sourcesChecked: (date: string) => `همه در ${date} بررسی شده‌اند.`,
  start: 'شروع پنج سؤال',
  close: 'بستن فرم',
  formLabel: 'فرم معرفی به تیم',
  stepOf: (n: number, total: number) => `سؤال ${fa(n)} از ${fa(total)}`,
  contactStep: 'آخرین قدم',
  next: 'بعدی',
  back: 'قبلی',
  submit: 'فرستادن درخواست',
  sending: 'در حال فرستادن…',
  optional: 'اختیاری',
  required: 'لازم',

  budget: {
    title: 'چه مبلغی را می‌توانید در یک کسب‌وکار بگذارید؟',
    hint: 'تقریبی کافی است. این رقم فقط برای پیدا کردن تیم مناسب است.',
    options: {
      lt50k: 'کمتر از ۵۰ هزار یورو',
      '50to150k': '۵۰ تا ۱۵۰ هزار یورو',
      '150to500k': '۱۵۰ تا ۵۰۰ هزار یورو',
      gt500k: 'بیش از ۵۰۰ هزار یورو',
      undisclosed: 'ترجیح می‌دهم نگویم',
    } satisfies Record<Budget, string>,
  },
  role: {
    title: 'در تیم چه نقشی می‌خواهید؟',
    options: {
      fulltime: 'فعال در تیم (تمام‌وقت)',
      parttime: 'فعال پاره‌وقت',
      capital: 'فقط سرمایه',
    } satisfies Record<Role, string>,
    /** Before the honesty line, when the reader picks «فقط سرمایه». */
    capitalLead: 'می‌توانید ادامه بدهید؛ فقط این را از الان بدانید:',
    capitalNote: TEAM_MATCH_HONESTY_SHORT,
  },
  skills: {
    title: 'چه تجربه‌ای با خودتان به تیم می‌آورید؟',
    hint: 'هر چند تا که درست است.',
    options: {
      tech: 'فنی/مهندسی',
      sales: 'فروش و بازاریابی',
      finance: 'مالی',
      ops: 'عملیات',
      domain: 'حوزه‌ی تخصصی',
    } satisfies Record<Skill, string>,
    note: 'توضیح کوتاه',
    noteHint: 'مثلاً رشته، صنعت یا چند سال سابقه.',
  },
  language: {
    title: 'زبان و کشور',
    english: 'انگلیسی‌تان در چه حدی است؟',
    englishOptions: {
      basic: 'پایه',
      working: 'کاری (جلسه و ایمیل)',
      fluent: 'روان',
    } satisfies Record<English, string>,
    other: 'زبان‌های دیگر',
    otherHint: 'مثلاً ترکی، آلمانی یا عربی.',
    countries: 'کدام کشورها را ترجیح می‌دهید؟',
    countriesHint: 'کشورهایی که الان دست‌کم یک مسیر استارتاپی باز دارند.',
    any: 'هر کجا مناسب باشد',
  },
  timeline: {
    title: 'کی می‌خواهید شروع کنید؟',
    options: {
      '3m': '۳ ماه',
      '6m': '۶ ماه',
      '12m': 'یک سال',
      unsure: 'هنوز نمی‌دانم',
    } satisfies Record<Timeline, string>,
  },
  contact: {
    title: 'چطور با شما تماس بگیریم؟',
    hint: 'دست‌کم یکی از تلگرام، ایمیل یا واتس‌اپ را بنویسید.',
    name: 'نام',
    telegram: 'آیدی تلگرام',
    email: 'ایمیل',
    whatsapp: 'شماره‌ی واتس‌اپ',
    whatsappHint: 'با کد کشور، مثلاً ‎+98‎',
    notes: 'چیز دیگری که بهتر است بدانیم',
    consent:
      'موافقم که ویزارودز درباره‌ی همین درخواست با من تماس بگیرد، و پیش از هر معرفی، خلاصه‌ای بی‌نام از پاسخ‌هایم (بدون نام و راه تماس) را به تیم مربوط نشان دهد. اطلاعات شما حداکثر ۱۲ ماه نگه داشته می‌شود.',
    privacy: 'نام و راه تماس شما را فقط تیم ویزارودز می‌بیند.',
  },

  errors: {
    pick: 'یکی از گزینه‌ها را انتخاب کنید.',
    pickMany: 'دست‌کم یک گزینه را انتخاب کنید.',
    name: 'نامتان را بنویسید.',
    contact: 'دست‌کم یک راه تماس بنویسید: تلگرام، ایمیل یا واتس‌اپ.',
    email: 'این ایمیل درست به نظر نمی‌رسد.',
    telegram: 'آیدی تلگرام بین ۴ تا ۳۲ حرف لاتین، عدد یا _ است.',
    whatsapp: 'شماره را با رقم‌های لاتین و کد کشور بنویسید.',
    consent: 'برای فرستادن، این مورد را تیک بزنید.',
  } satisfies Record<StepErrorKey, string>,
  sendFailed: 'فرستادن نشد. چند دقیقه بعد دوباره امتحان کنید، یا در تلگرام پیام بدهید.',
  rateLimited: 'امروز چند بار از همین اتصال درخواست فرستاده شده. فردا دوباره امتحان کنید، یا در تلگرام پیام بدهید.',

  done: (replyTime: string | null) => (replyTime ? `ممنون. یکی از ما ظرف ${replyTime} با شما تماس می‌گیرد.` : 'ممنون. یکی از ما با شما تماس می‌گیرد.'),

  /** /fa/tools, group «کجا بروم؟». */
  hubLead: 'سرمایه دارید و می‌خواهید به یک تیم بپیوندید؟',
  hubLink: 'پنج سؤال برای معرفی به تیم',
};

/** Admin labels for the statuses (the admin is English, like the rest of /admin). */
export const TEAM_MATCH_STATUS_LABEL: Record<TeamMatchStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  INTRODUCED: 'Introduced',
  CLOSED: 'Closed',
};
