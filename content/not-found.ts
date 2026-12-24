// ============================================================================
// content/not-found.ts
// Copy for the 404 departures board (components/silk-road/not-found). The
// "flights" are real pages; flight numbers and gates are decoration only.
// ============================================================================
export type NfLocale = 'fa' | 'en';

export type NfFlight = { code: string; gate: string; path: string; label: string };

export type NfCopy = {
  title: string;
  kicker: string;
  heading: string;
  lede: string;
  caption: string;
  cols: { time: string; flight: string; to: string; gate: string; status: string };
  cancelled: string;
  boarding: string;
  onTime: string;
  yourPage: string;
  guess: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  home: string;
  contact: string;
  other?: { href: string; label: string };
  flights: NfFlight[];
  /** Random labels the cells flip through before they settle. */
  flapPool: string[];
};

export const NOT_FOUND_COPY: Record<NfLocale, NfCopy> = {
  fa: {
    title: 'پرواز ۴۰۴ لغو شد | VisaRoads',
    kicker: 'تابلوی پروازها · فرودگاه VisaRoads',
    heading: 'پرواز ۴۰۴ لغو شد',
    lede: 'صفحه‌ای که دنبالش بودید در پروازهای امروز نیست. شاید آدرس عوض شده یا یک حرفش جا افتاده. یکی از پروازهای زیر را بگیرید یا در مجله جست‌وجو کنید.',
    caption: 'پروازهای جایگزین: صفحه‌های اصلی سایت',
    cols: { time: 'ساعت', flight: 'پرواز', to: 'مقصد', gate: 'دروازه', status: 'وضعیت' },
    cancelled: 'لغو شد',
    boarding: 'سوار شوید',
    onTime: 'به‌موقع',
    yourPage: 'صفحه‌ی شما',
    guess: 'شاید منظورتان این بود',
    searchLabel: 'جست‌وجو در مجله',
    searchPlaceholder: 'مثلاً ویزای استارتاپ هلند',
    searchButton: 'جست‌وجو',
    home: 'برگشت به صفحه‌ی اصلی',
    contact: 'تماس با ما',
    flights: [
      { code: 'VR 101', gate: '۳', path: '/destinations', label: 'مقایسه‌ی کشورها' },
      { code: 'VR 214', gate: '۷', path: '/which-path', label: 'کدام مسیر برای من است؟' },
      { code: 'VR 330', gate: '۱۲', path: '/idea-assessment', label: 'ارزیابی ایده‌ی استارتاپ' },
      { code: 'VR 402', gate: '۵', path: '/book-meeting', label: 'رزرو جلسه با منتور' },
      { code: 'VR 518', gate: '۹', path: '/blog', label: 'مجله' },
      { code: 'VR 600', gate: '۱', path: '', label: 'صفحه‌ی اصلی' },
    ],
    flapPool: ['فنلاند', 'هلند', 'دانمارک', 'بریتانیا', 'آلبرتا', 'بریتیش کلمبیا', 'استرالیا', 'آمریکا', 'شیلی', 'ترکیه', 'اسپانیا', 'بلژیک'],
  },
  en: {
    title: 'Flight 404 is cancelled | VisaRoads',
    kicker: 'Departures · VisaRoads airport',
    heading: 'Flight 404 is cancelled',
    lede: "The page you were looking for isn't on today's departures. The address may have changed or lost a letter. Board one of the flights below, or search the blog.",
    caption: 'Alternative flights: the main pages of the site',
    cols: { time: 'Time', flight: 'Flight', to: 'Destination', gate: 'Gate', status: 'Status' },
    cancelled: 'Cancelled',
    boarding: 'Boarding',
    onTime: 'On time',
    yourPage: 'Your page',
    guess: 'Did you mean',
    searchLabel: 'Search the blog',
    searchPlaceholder: 'e.g. Netherlands startup visa',
    searchButton: 'Search',
    home: 'Back to the home page',
    contact: 'Contact us',
    other: { href: '/fa', label: 'نسخه‌ی فارسی سایت' },
    flights: [
      { code: 'VR 101', gate: 'A3', path: '/destinations', label: 'Compare countries' },
      { code: 'VR 214', gate: 'B7', path: '/which-path', label: 'Which path fits me?' },
      { code: 'VR 402', gate: 'C5', path: '/book-meeting', label: 'Book a mentor session' },
      { code: 'VR 518', gate: 'D9', path: '/blog', label: 'Blog' },
      { code: 'VR 600', gate: 'A1', path: '', label: 'Home' },
    ],
    flapPool: ['FINLAND', 'NETHERLANDS', 'DENMARK', 'UNITED KINGDOM', 'ALBERTA', 'BRITISH COLUMBIA', 'AUSTRALIA', 'USA', 'CHILE', 'TURKEY', 'SPAIN', 'BELGIUM'],
  },
};
