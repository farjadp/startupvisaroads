// ============================================================================
// content/silk-road/route-compare.ts
// The words of the route comparison (components/silk-road/destinations/
// SrRouteExplorer) and of the English /en/destinations page, per locale.
// UI words and labels only: every figure and every route line comes from
// lib/routes-v2 through lib/silk-road/route-compare.ts. No prices, no claims.
// ============================================================================
import type { V2Country, V2Family } from '@/lib/routes-v2';
import type { RouteStatus, MoneyBasis, V2Currency } from '@/lib/routes-v2/types';
import type { BadgeKey, Goal, SortKey, UsdBasis } from '@/lib/silk-road/route-compare';
import { toPersianDigits } from '@/lib/fa/format';

export type RouteCompareCopy = {
  dir: 'ltr' | 'rtl';
  numberLocale: string;
  digits: (s: string) => string;
  sectionId: string;
  eyebrow: string;
  heading: string;
  intro: (routes: string, countries: string) => string;
  fxNote: (date: string) => string;
  countries: Record<V2Country, string>;
  families: Record<V2Family, string>;
  status: Record<RouteStatus, string>;
  basis: Record<MoneyBasis, string>;
  usdBasis: Record<UsdBasis, string>;
  currency: Record<V2Currency, string>;
  badges: Record<BadgeKey, { label: string; title: string }>;
  quiz: {
    heading: string;
    sub: string;
    goal: string;
    goals: Record<Goal, string>;
    budget: string;
    budgets: { any: string; 25000: string; 100000: string; 500000: string };
    passport: string;
    passportOther: string;
    openOnly: string;
    reset: string;
    result: (n: string, total: string) => string;
    resultNone: string;
    fitsStamp: string;
  };
  filters: {
    search: string;
    searchPlaceholder: string;
    types: string;
    allTypes: string;
    showing: (n: string, total: string) => string;
    empty: string;
    clear: string;
  };
  table: {
    caption: string;
    scroll: string;
    sortBy: (col: string) => string;
    cols: { pick: string; route: string; type: string; status: string; money: string; processing: string; pr: string; family: string; criteria: string; sources: string };
    sortable: Partial<Record<SortKey, string>>;
    pick: (name: string) => string;
    noMoney: string;
    noProcessing: string;
    noFamily: string;
    moreLines: (n: string) => string;
    about: string;
    criteriaOf: (deciding: string) => string;
    checked: (date: string) => string;
    unverified: string;
    blocked: (codes: string) => string;
    guide: string;
    agency: string;
  };
  tray: {
    heading: string;
    empty: string;
    hint: (max: string) => string;
    full: (max: string) => string;
    remove: (name: string) => string;
    clear: string;
    metrics: { usd: string; criteria: string; deciding: string; sources: string };
    noValue: string;
    textRows: { processing: string; pr: string; agency: string };
  };
};

const PASSPORT_NAMES_EN: Record<string, string> = { IR: 'Iran', RU: 'Russia', BY: 'Belarus' };
const PASSPORT_NAMES_FA: Record<string, string> = { IR: 'ایران', RU: 'روسیه', BY: 'بلاروس' };
export function passportName(code: string, locale: 'en' | 'fa'): string {
  return (locale === 'fa' ? PASSPORT_NAMES_FA : PASSPORT_NAMES_EN)[code] ?? code;
}

const EN: RouteCompareCopy = {
  dir: 'ltr',
  numberLocale: 'en-US',
  digits: (s) => s,
  sectionId: 'compare-routes',
  eyebrow: 'Route comparison',
  heading: 'Every route, side by side',
  intro: (routes, countries) =>
    `${routes} routes in ${countries} countries, from the same official-source data as the VisaRoads app. Sort any column, answer three questions to light up the routes that fit, or pick up to three routes to compare.`,
  fxNote: (date) =>
    `Figures stay in their own currency. The “about USD” line converts each route’s first money line at the European Central Bank reference rates of ${date}; a monthly figure is shown × 12. It is a rough guide for comparing, not the amount any authority asks for.`,
  countries: {
    CA: 'Canada', US: 'United States', DK: 'Denmark', FI: 'Finland', EE: 'Estonia', NL: 'Netherlands', IT: 'Italy', TR: 'Türkiye', IL: 'Israel',
    AE: 'United Arab Emirates', AU: 'Australia', AT: 'Austria', NO: 'Norway', IE: 'Ireland', SE: 'Sweden', ES: 'Spain', BG: 'Bulgaria',
  },
  families: { startup: 'Startup', entrepreneur: 'Business', talent: 'Talent & work', express: 'Skilled', study: 'Study' },
  status: { open: 'Open', limited: 'Limited', paused: 'Paused', closed: 'Closed' },
  basis: { once: 'one-off', year: 'for the year', perYear: 'per year', month: 'per month', prevYearIncome: 'previous-year income' },
  usdBasis: { once: 'one-off', year: 'per year', month12: '12 × monthly', prevYear: 'previous-year income' },
  currency: { CAD: 'CAD', USD: 'USD', EUR: 'EUR', DKK: 'DKK', TRY: 'TRY', ILS: 'ILS', AED: 'AED', AUD: 'AUD', NOK: 'NOK', SEK: 'SEK' },
  badges: {
    lowestMoney: { label: 'Lowest figure', title: 'The lowest first money line among open routes of this type' },
    shortestList: { label: 'Shortest list', title: 'The fewest published conditions among open routes of this type' },
    bestSourced: { label: 'Best sourced', title: 'Cites the most official sources of any route' },
  },
  quiz: {
    heading: 'Which routes fit you?',
    sub: 'Three quick answers. Matching routes light up; nothing is hidden.',
    goal: 'What do you want to do?',
    goals: { any: 'Anything', startup: 'Build a startup', business: 'Run a business', talent: 'Work on my talent', study: 'Study' },
    budget: 'Money you can show',
    budgets: { any: 'Any amount', 25000: 'Up to about USD 25,000', 100000: 'Up to about USD 100,000', 500000: 'Up to about USD 500,000' },
    passport: 'Your passport',
    passportOther: 'Another passport',
    openOnly: 'Open routes only',
    reset: 'Start again',
    result: (n, total) => `${n} of ${total} routes fit your answers`,
    resultNone: 'No route fits all three answers. Try a larger amount or another goal.',
    fitsStamp: 'Fits',
  },
  filters: {
    search: 'Search routes',
    searchPlaceholder: 'Country, route or authority',
    types: 'Route type',
    allTypes: 'All types',
    showing: (n, total) => `Showing ${n} of ${total} routes`,
    empty: 'No route matches this search.',
    clear: 'Clear search and types',
  },
  table: {
    caption: 'Every route in the VisaRoads data: type, status, money, processing, path to residence, family, conditions and sources',
    scroll: 'Scroll sideways to see every column.',
    sortBy: (col) => `Sort by ${col}`,
    cols: {
      pick: 'Compare',
      route: 'Route',
      type: 'Type',
      status: 'Status',
      money: 'Money',
      processing: 'Processing',
      pr: 'Path to residence',
      family: 'Family',
      criteria: 'Conditions',
      sources: 'Sources',
    },
    sortable: { route: 'route', type: 'type', status: 'status', money: 'money (about USD)', criteria: 'number of conditions', sources: 'number of sources' },
    pick: (name) => `Add ${name} to the comparison`,
    noMoney: 'No money line in our data',
    noProcessing: 'Not published in our data',
    noFamily: 'No family figure in our data',
    moreLines: (n) => `+ ${n} more family lines`,
    about: 'about',
    criteriaOf: (deciding) => `${deciding} deciding`,
    checked: (date) => `checked ${date}`,
    unverified: 'A figure awaits official confirmation',
    blocked: (codes) => `Closed to ${codes} passports`,
    guide: 'Read the guide',
    agency: 'Decided by',
  },
  tray: {
    heading: 'Your comparison',
    empty: 'Pick up to three routes with the boxes in the table to see them side by side.',
    hint: (max) => `Up to ${max} routes`,
    full: (max) => `You have ${max} routes. Remove one to add another.`,
    remove: (name) => `Remove ${name} from the comparison`,
    clear: 'Clear',
    metrics: { usd: 'First money line, about USD', criteria: 'Published conditions', deciding: 'Deciding conditions', sources: 'Official sources' },
    noValue: 'none in our data',
    textRows: { processing: 'Processing', pr: 'Path to residence', agency: 'Decided by' },
  },
};

const FA: RouteCompareCopy = {
  dir: 'rtl',
  numberLocale: 'fa-IR',
  digits: toPersianDigits,
  sectionId: 'compare-routes',
  eyebrow: 'مقایسه‌ی مسیرها',
  heading: 'همه‌ی مسیرها، کنار هم',
  intro: (routes, countries) =>
    `${routes} مسیر در ${countries} کشور، از همان داده‌های منابع رسمی که اپ ویزارود می‌خواند. هر ستون را مرتب کنید، با سه پاسخ کوتاه مسیرهای مناسب خود را روشن کنید، یا تا سه مسیر را برای مقایسه برگزینید.`,
  fxNote: (date) =>
    `هر رقم به ارز خودش آمده است. سطر «حدود دلار آمریکا» نخستین رقم مالی هر مسیر را با نرخ مرجع بانک مرکزی اروپا در ${date} تبدیل می‌کند و رقم ماهانه را ضرب در ۱۲ نشان می‌دهد. این فقط راهنمایی تقریبی برای مقایسه است، نه مبلغی که نهادی از شما بخواهد.`,
  countries: {
    CA: 'کانادا', US: 'آمریکا', DK: 'دانمارک', FI: 'فنلاند', EE: 'استونی', NL: 'هلند', IT: 'ایتالیا', TR: 'ترکیه', IL: 'اسرائیل',
    AE: 'امارات', AU: 'استرالیا', AT: 'اتریش', NO: 'نروژ', IE: 'ایرلند', SE: 'سوئد', ES: 'اسپانیا', BG: 'بلغارستان',
  },
  families: { startup: 'استارتاپ', entrepreneur: 'کسب‌وکار', talent: 'استعداد و کار', express: 'نیروی متخصص', study: 'تحصیل' },
  status: { open: 'باز', limited: 'محدود', paused: 'متوقف', closed: 'بسته' },
  basis: { once: 'یک‌جا', year: 'برای یک سال', perYear: 'در سال', month: 'در ماه', prevYearIncome: 'درآمد سال قبل' },
  usdBasis: { once: 'یک‌جا', year: 'در سال', month12: '۱۲ × ماهانه', prevYear: 'درآمد سال قبل' },
  currency: { CAD: 'دلار کانادا', USD: 'دلار آمریکا', EUR: 'یورو', DKK: 'کرون دانمارک', TRY: 'لیر ترکیه', ILS: 'شِکِل', AED: 'درهم امارات', AUD: 'دلار استرالیا', NOK: 'کرون نروژ', SEK: 'کرون سوئد' },
  badges: {
    lowestMoney: { label: 'کمترین رقم', title: 'کمترین نخستین رقم مالی میان مسیرهای باز همین نوع' },
    shortestList: { label: 'کوتاه‌ترین فهرست', title: 'کمترین شرط منتشرشده میان مسیرهای باز همین نوع' },
    bestSourced: { label: 'پرمنبع‌ترین', title: 'بیشترین منبع رسمی را میان همه‌ی مسیرها دارد' },
  },
  quiz: {
    heading: 'کدام مسیرها به شما می‌خورند؟',
    sub: 'سه پاسخ کوتاه. مسیرهای جور روشن می‌شوند و هیچ سطری پنهان نمی‌شود.',
    goal: 'می‌خواهید چه کنید؟',
    goals: { any: 'فرقی نمی‌کند', startup: 'ساختن استارتاپ', business: 'اداره‌ی کسب‌وکار', talent: 'کار با تکیه بر توانایی', study: 'تحصیل' },
    budget: 'پولی که می‌توانید نشان دهید',
    budgets: { any: 'هر مبلغی', 25000: 'تا حدود ۲۵٬۰۰۰ دلار آمریکا', 100000: 'تا حدود ۱۰۰٬۰۰۰ دلار آمریکا', 500000: 'تا حدود ۵۰۰٬۰۰۰ دلار آمریکا' },
    passport: 'گذرنامه‌ی شما',
    passportOther: 'گذرنامه‌ی دیگر',
    openOnly: 'فقط مسیرهای باز',
    reset: 'از نو',
    result: (n, total) => `${n} مسیر از ${total} مسیر با پاسخ‌های شما جور است`,
    resultNone: 'هیچ مسیری با هر سه پاسخ جور نیست. مبلغ بیشتر یا هدف دیگری را امتحان کنید.',
    fitsStamp: 'جور است',
  },
  filters: {
    search: 'جست‌وجوی مسیر',
    searchPlaceholder: 'کشور، مسیر یا نهاد',
    types: 'نوع مسیر',
    allTypes: 'همه‌ی نوع‌ها',
    showing: (n, total) => `نمایش ${n} مسیر از ${total}`,
    empty: 'هیچ مسیری با این جست‌وجو پیدا نشد.',
    clear: 'پاک کردن جست‌وجو و نوع‌ها',
  },
  table: {
    caption: 'همه‌ی مسیرهای داده‌های ویزارود: نوع، وضعیت، پول، زمان رسیدگی، راه اقامت، خانواده، شرط‌ها و منابع',
    scroll: 'برای دیدن همه‌ی ستون‌ها جدول را به پهلو بکشید.',
    sortBy: (col) => `مرتب‌سازی بر اساس ${col}`,
    cols: {
      pick: 'مقایسه',
      route: 'مسیر',
      type: 'نوع',
      status: 'وضعیت',
      money: 'پول',
      processing: 'زمان رسیدگی',
      pr: 'راه اقامت',
      family: 'خانواده',
      criteria: 'شرط‌ها',
      sources: 'منابع',
    },
    sortable: { route: 'مسیر', type: 'نوع', status: 'وضعیت', money: 'پول (حدود دلار آمریکا)', criteria: 'تعداد شرط‌ها', sources: 'تعداد منابع' },
    pick: (name) => `افزودن ${name} به مقایسه`,
    noMoney: 'رقم مالی در داده‌های ما نیست',
    noProcessing: 'در داده‌های ما منتشر نشده',
    noFamily: 'رقمی برای خانواده در داده‌های ما نیست',
    moreLines: (n) => `+ ${n} رقم دیگر`,
    about: 'حدود',
    criteriaOf: (deciding) => `${deciding} شرط تعیین‌کننده`,
    checked: (date) => `بررسی‌شده ${date}`,
    unverified: 'یک رقم هنوز در منبع رسمی تأیید نشده',
    blocked: (codes) => `بسته برای گذرنامه‌ی ${codes}`,
    guide: 'خواندن راهنما',
    agency: 'تصمیم‌گیرنده',
  },
  tray: {
    heading: 'مقایسه‌ی شما',
    empty: 'با خانه‌های جدول تا سه مسیر را برگزینید تا کنار هم ببینید.',
    hint: (max) => `تا ${max} مسیر`,
    full: (max) => `${max} مسیر برگزیده‌اید. برای افزودن، یکی را بردارید.`,
    remove: (name) => `برداشتن ${name} از مقایسه`,
    clear: 'پاک کردن',
    metrics: { usd: 'نخستین رقم مالی، حدود دلار آمریکا', criteria: 'شرط‌های منتشرشده', deciding: 'شرط‌های تعیین‌کننده', sources: 'منابع رسمی' },
    noValue: 'در داده‌های ما نیست',
    textRows: { processing: 'زمان رسیدگی', pr: 'راه اقامت', agency: 'تصمیم‌گیرنده' },
  },
};

export function routeCompareCopy(locale: 'en' | 'fa'): RouteCompareCopy {
  return locale === 'fa' ? FA : EN;
}

/** The English /en/destinations page around the comparison. Plain page words, no figures. */
export const destinationsEn = {
  title: 'Startup visa destinations compared',
  description: (routes: string, countries: string) =>
    `Compare ${routes} startup, business, talent and study routes in ${countries} countries: money, processing, path to residence, family and status, from official sources.`,
  crumbHome: 'Home',
  crumb: 'Destinations',
  h1: 'Every destination, compared',
  sub: 'Each country has its own evaluating body and its own criteria. Line the routes up, find the ones that fit you, and open the guide for the one you choose.',
  imageAlt: '',
};
