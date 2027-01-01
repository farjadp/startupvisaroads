// ============================================================================
// lib/nav.ts
// One source for the header, the mobile drawer and the footer (option A,
// chosen 23 Nov 2026): five top items, a Destinations panel grouped by region,
// one CTA. /fa is its own site, so it has its own lists, not translations.
// lib/__tests__/nav.test.ts checks every href is a real page, that no Persian
// link hits a 301, and that the footer keeps every link the old menus had.
// ============================================================================

export type NavLocale = 'en' | 'fa';

export type NavLink = {
  href: string;
  label: string;
  /** A short status shown as a tag: paused, announced, closed. */
  status?: string;
  /** New in the menu; drawn in the accent colour. */
  isNew?: boolean;
};

export type NavRegion = { key: string; title: string; links: NavLink[] };

export type NavTop =
  | { kind: 'link'; href: string; label: string }
  | { kind: 'destinations'; label: string }
  | { kind: 'menu'; key: string; label: string; links: NavLink[] };

export type NavCopy = {
  top: NavTop[];
  regions: NavRegion[];
  /** The "Start here" column beside the regions. */
  start: {
    title: string;
    quiz: { href: string; title: string; body: string; action: string };
    links: NavLink[];
  };
  cta: { href: string; label: string };
  /** Secondary action shown under the CTA in the drawer. */
  secondary: { href: string; label: string } | null;
  login: { href: string; label: string } | null;
  ui: {
    menu: string;
    close: string;
    back: string;
    primaryNav: string;
    languageLabel: string;
    otherLanguage: string;
  };
};

const EN_REGIONS: NavRegion[] = [
  {
    key: 'canada',
    title: 'Канада',
    links: [
      { href: '/pnp', label: 'Entrepreneur PNP · сравнение провинций' },
      { href: '/pnp/bc', label: 'Британская Колумбия' },
      { href: '/pnp/alberta', label: 'Альберта' },
      { href: '/pnp/alberta/foreign-graduate-entrepreneur', label: 'Альберта · иностранные выпускники', isNew: true },
      { href: '/pnp/manitoba', label: 'Манитоба' },
      { href: '/pnp/nova-scotia', label: 'Новая Шотландия' },
      { href: '/pnp/new-brunswick', label: 'Нью-Брансуик' },
      { href: '/pnp/pei', label: 'Остров Принца Эдуарда' },
      { href: '/c10-work-permit', label: 'Разрешение на работу C10', isNew: true },
      { href: '/high-impact-startup-pilot', label: 'High Impact Start-up Pilot (пилотная программа)', status: 'объявлена' },
      { href: '/startup-visa-canada', label: 'Start-Up Visa (стартап-виза)', status: 'приостановлена' },
    ],
  },
  {
    key: 'europe',
    title: 'Европа и Великобритания',
    links: [
      { href: '/country/denmark', label: 'Дания' },
      { href: '/europe/netherlands', label: 'Нидерланды' },
      { href: '/country/finland', label: 'Финляндия' },
      { href: '/country/italy', label: 'Италия' },
      { href: '/europe/spain', label: 'Испания' },
      { href: '/europe/bulgaria', label: 'Болгария' },
      { href: '/europe/belgium', label: 'Бельгия' },
      { href: '/europe/estonia', label: 'Эстония' },
      { href: '/uk/innovator-founder', label: 'Великобритания: Innovator Founder' },
    ],
  },
  {
    key: 'usa',
    title: 'США',
    links: [
      { href: '/country/usa', label: 'Маршруты для основателей: обзор' },
      { href: '/usa/o-1a', label: 'O-1A' },
      { href: '/usa/eb2-niw', label: 'EB-2 NIW' },
      { href: '/usa/eb1', label: 'EB-1A' },
    ],
  },
  {
    key: 'world',
    title: 'Другие страны',
    links: [
      { href: '/country/australia', label: 'Австралия (NIV 858)' },
      { href: '/country/turkey', label: 'Турция: Tech Visa' },
      { href: '/start-up-chile', label: 'Чили · Start-Up Chile' },
      { href: '/country/uae', label: 'ОАЭ: Golden Visa' },
      { href: '/country/israel', label: 'Израиль: Innovation Visa' },
    ],
  },
];

const FA_REGIONS: NavRegion[] = [
  {
    key: 'canada',
    title: 'کانادا',
    links: [
      { href: '/pnp', label: 'کارآفرینی استانی · مقایسه‌ی استان‌ها' },
      { href: '/pnp/bc', label: 'بریتیش کلمبیا' },
      { href: '/pnp/alberta', label: 'آلبرتا' },
      { href: '/pnp/alberta/foreign-graduate-entrepreneur', label: 'آلبرتا · فارغ‌التحصیل خارجی', isNew: true },
      { href: '/pnp/manitoba', label: 'منیتوبا' },
      { href: '/pnp/nova-scotia', label: 'نوااسکوشیا' },
      { href: '/pnp/new-brunswick', label: 'نیوبرانزویک' },
      { href: '/pnp/pei', label: 'جزیره‌ی پرنس ادوارد' },
      { href: '/high-impact-startup-pilot', label: 'پایلوت High Impact', status: 'اعلام‌شده' },
      { href: '/canada-startup-visa', label: 'استارتاپ ویزا', status: 'متوقف' },
    ],
  },
  {
    key: 'europe',
    title: 'اروپا و انگلیس',
    links: [
      { href: '/europe/denmark', label: 'دانمارک' },
      { href: '/europe/netherlands', label: 'هلند' },
      { href: '/europe/finland', label: 'فنلاند' },
      { href: '/europe/italy', label: 'ایتالیا' },
      { href: '/europe/spain', label: 'اسپانیا' },
      { href: '/europe/bulgaria', label: 'بلغارستان' },
      { href: '/europe/belgium', label: 'بلژیک' },
      { href: '/europe/estonia', label: 'استونی' },
      { href: '/uk/innovator-founder', label: 'انگلیس' },
    ],
  },
  {
    key: 'usa',
    title: 'آمریکا',
    links: [
      { href: '/usa', label: 'مسیرهای فاندر' },
      { href: '/usa/o-1a', label: 'O-1A' },
      { href: '/usa-eb2-niw', label: 'EB-2 NIW' },
    ],
  },
  {
    key: 'world',
    title: 'مقصدهای دیگر',
    links: [
      { href: '/australia', label: 'استرالیا' },
      { href: '/turkey-tech-visa', label: 'ترکیه' },
      { href: '/start-up-chile', label: 'شیلی · استارتاپ شیلی' },
      { href: '/israel', label: 'اسرائیل', status: 'باز نیست' },
    ],
  },
];

export const NAV: Record<NavLocale, NavCopy> = {
  en: {
    top: [
      { kind: 'destinations', label: 'Направления' },
      { kind: 'link', href: '/mentorship', label: 'Менторство' },
      { kind: 'link', href: '/pricing', label: 'Цены' },
      { kind: 'link', href: '/blog', label: 'Блог' },
      {
        kind: 'menu',
        key: 'about',
        label: 'О нас',
        links: [
          { href: '/about', label: 'Наша история' },
          { href: '/team', label: 'Команда' },
          { href: '/services', label: 'Консультационные услуги' },
          { href: '/partners', label: 'Для иммиграционных компаний' },
          { href: '/faq', label: 'FAQ' },
          { href: '/contact', label: 'Контакты' },
          { href: '/book-meeting', label: 'Записаться на звонок' },
        ],
      },
    ],
    regions: EN_REGIONS,
    start: {
      title: 'С чего начать',
      quiz: {
        href: '/which-path',
        title: 'Не знаете, с чего начать?',
        body: 'Семь вопросов о команде, деньгах и сроках. В ответ вы получите рекомендуемый маршрут.',
        action: 'Подобрать маршрут',
      },
      links: [
        { href: '/country', label: 'Сравнить все страны' },
        { href: '/tools', label: 'Инструменты самооценки' },
        { href: '/app', label: 'Приложение VisaRoads' },
      ],
    },
    cta: { href: '/which-path', label: 'Найти мой маршрут' },
    secondary: { href: '/book-meeting', label: 'Записаться на звонок' },
    login: { href: '/login', label: 'Вход для клиентов' },
    ui: {
      menu: 'Открыть меню',
      close: 'Закрыть меню',
      back: 'Назад',
      primaryNav: 'Главное меню',
      languageLabel: 'Русский',
      otherLanguage: 'فارسی',
    },
  },
  fa: {
    top: [
      { kind: 'destinations', label: 'مسیرها' },
      { kind: 'link', href: '/mentorship', label: 'منتورشیپ' },
      { kind: 'link', href: '/pricing', label: 'قیمت‌ها' },
      { kind: 'link', href: '/blog', label: 'مجله' },
      {
        kind: 'menu',
        key: 'about',
        label: 'درباره‌ی ما',
        links: [
          { href: '/about', label: 'درباره‌ی ما' },
          { href: '/partners', label: 'همکاری با مؤسسات مهاجرت' },
          { href: '/webinar', label: 'وبینار' },
          { href: '/faq', label: 'سؤالات متداول' },
          { href: '/contact', label: 'تماس و مشاوره' },
        ],
      },
    ],
    regions: FA_REGIONS,
    start: {
      title: 'از کجا شروع کنم',
      quiz: {
        href: '/which-path',
        title: 'نمی‌دانید از کجا شروع کنید؟',
        body: 'هفت سؤال درباره‌ی تیم، سرمایه و زمان‌بندی. خروجی: مسیر پیشنهادی.',
        action: 'مسیر من کدام است؟',
      },
      links: [{ href: '/app', label: 'اپلیکیشن VisaRoads' }],
    },
    cta: { href: '/which-path', label: 'مسیر من کدام است؟' },
    // The label says contact, so it stays /contact. /fa/book-meeting exists only
    // with website v2 on (template 08); the v2 footer and CTA band link to it.
    secondary: { href: '/contact', label: 'تماس و مشاوره' },
    login: null,
    ui: {
      menu: 'باز کردن منو',
      close: 'بستن منو',
      back: 'بازگشت',
      primaryNav: 'منوی اصلی',
      languageLabel: 'فارسی',
      otherLanguage: 'English',
    },
  },
};

export type FooterColumn = { title: string; groups: { title?: string; links: NavLink[] }[] };

/**
 * The footer is a sitemap: every route, every money page, every company page.
 * It is the one link set present on every page, so it carries the crawl paths
 * the slimmer header no longer shows at the top level.
 */
export function footerColumns(locale: NavLocale): FooterColumn[] {
  const nav = NAV[locale];
  const [canada, europe, usa, world] = nav.regions;
  if (locale === 'en') {
    return [
      { title: canada.title, groups: [{ links: [{ href: '/country/canada', label: 'Канада: обзор' }, ...canada.links] }] },
      { title: europe.title, groups: [{ links: europe.links }] },
      { title: 'США и мир', groups: [{ title: usa.title, links: usa.links }, { title: world.title, links: world.links }] },
      {
        title: 'С чего начать',
        groups: [{
          links: [
            { href: '/which-path', label: 'Какой маршрут мне подходит?' },
            { href: '/country', label: 'Сравнить все страны' },
            { href: '/tools', label: 'Инструменты самооценки' },
            { href: '/mentorship', label: 'Менторство' },
            { href: '/services', label: 'Консультационные услуги' },
            { href: '/pricing', label: 'Цены' },
            { href: '/app', label: 'Приложение' },
            { href: '/faq', label: 'FAQ' },
          ],
        }],
      },
      {
        title: 'Компания',
        groups: [{
          links: [
            { href: '/about', label: 'Наша история' },
            { href: '/team', label: 'Команда' },
            { href: '/partners', label: 'Для иммиграционных компаний' },
            { href: '/blog', label: 'Блог' },
            { href: '/data-reports', label: 'Отчёты с данными' },
            { href: '/case-studies', label: 'Кейсы' },
            { href: '/contact', label: 'Контакты' },
            { href: '/book-meeting', label: 'Записаться на звонок' },
            { href: '/login', label: 'Вход для клиентов' },
          ],
        }],
      },
    ];
  }
  return [
    { title: canada.title, groups: [{ links: canada.links }] },
    { title: europe.title, groups: [{ links: europe.links }] },
    { title: 'آمریکا و دیگر مقصدها', groups: [{ title: usa.title, links: usa.links }, { title: world.title, links: world.links }] },
    {
      title: 'شروع',
      groups: [{
        links: [
          { href: '/which-path', label: 'کدام مسیر برای من؟' },
          { href: '/mentorship', label: 'منتورشیپ' },
          { href: '/pricing', label: 'قیمت‌ها' },
          { href: '/app', label: 'اپلیکیشن' },
          { href: '/faq', label: 'سؤالات متداول' },
          { href: '/webinar', label: 'وبینار' },
        ],
      }],
    },
    {
      title: 'ما',
      groups: [{
        links: [
          { href: '/about', label: 'درباره‌ی ما' },
          { href: '/team', label: 'تیم' },
          { href: '/partners', label: 'همکاری با مؤسسات مهاجرت' },
          { href: '/blog', label: 'مجله' },
          { href: '/data-reports', label: 'گزارش‌های آماری' },
          { href: '/case-studies', label: 'نمونه‌پرونده‌ها' },
          { href: '/contact', label: 'تماس و مشاوره' },
        ],
      }],
    },
  ];
}

/** Every href the header, drawer and footer render for a locale. */
export function allNavHrefs(locale: NavLocale): string[] {
  const nav = NAV[locale];
  const hrefs = [
    ...nav.top.flatMap((t) => (t.kind === 'link' ? [t.href] : t.kind === 'menu' ? t.links.map((l) => l.href) : [])),
    ...nav.regions.flatMap((r) => r.links.map((l) => l.href)),
    nav.start.quiz.href,
    ...nav.start.links.map((l) => l.href),
    nav.cta.href,
    ...(nav.secondary ? [nav.secondary.href] : []),
    ...(nav.login ? [nav.login.href] : []),
    ...footerColumns(locale).flatMap((c) => c.groups.flatMap((g) => g.links.map((l) => l.href))),
  ];
  return [...new Set(hrefs)];
}
