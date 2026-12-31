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

const PASSPORT_NAMES_EN: Record<string, string> = { IR: 'Иран', RU: 'Россия', BY: 'Беларусь' };
const PASSPORT_NAMES_FA: Record<string, string> = { IR: 'ایران', RU: 'روسیه', BY: 'بلاروس' };
export function passportName(code: string, locale: 'en' | 'fa'): string {
  return (locale === 'fa' ? PASSPORT_NAMES_FA : PASSPORT_NAMES_EN)[code] ?? code;
}

const EN: RouteCompareCopy = {
  dir: 'ltr',
  numberLocale: 'en-US',
  digits: (s) => s,
  sectionId: 'compare-routes',
  eyebrow: 'Сравнение маршрутов',
  heading: 'Все маршруты рядом',
  intro: (routes, countries) =>
    `${routes} маршрутов в ${countries} странах — по тем же данным из официальных источников, что и в приложении VisaRoads. Отсортируйте любой столбец, ответьте на три вопроса, чтобы подсветить подходящие маршруты, или выберите до трёх маршрутов для сравнения.`,
  fxNote: (date) =>
    `Суммы указаны в своей валюте. Строка «около USD» пересчитывает первую денежную строку каждого маршрута по справочным курсам Европейского центрального банка на ${date}; месячная сумма показана × 12. Это грубый ориентир для сравнения, а не сумма, которую требует какое-либо ведомство.`,
  countries: {
    CA: 'Канада', US: 'США', DK: 'Дания', FI: 'Финляндия', EE: 'Эстония', NL: 'Нидерланды', IT: 'Италия', TR: 'Турция', IL: 'Израиль',
    AE: 'ОАЭ', AU: 'Австралия', AT: 'Австрия', NO: 'Норвегия', IE: 'Ирландия', SE: 'Швеция', ES: 'Испания', BG: 'Болгария',
  },
  families: { startup: 'Стартап', entrepreneur: 'Бизнес', talent: 'Таланты и работа', express: 'Квалифицированные специалисты', study: 'Учёба' },
  status: { open: 'Открыт', limited: 'Ограничен', paused: 'Приостановлен', closed: 'Закрыт' },
  basis: { once: 'единовременно', year: 'за год', perYear: 'в год', month: 'в месяц', prevYearIncome: 'доход за прошлый год' },
  usdBasis: { once: 'единовременно', year: 'в год', month12: '12 × месячная сумма', prevYear: 'доход за прошлый год' },
  currency: { CAD: 'CAD', USD: 'USD', EUR: 'EUR', DKK: 'DKK', TRY: 'TRY', ILS: 'ILS', AED: 'AED', AUD: 'AUD', NOK: 'NOK', SEK: 'SEK' },
  badges: {
    lowestMoney: { label: 'Наименьшая сумма', title: 'Наименьшая первая денежная строка среди открытых маршрутов этого типа' },
    shortestList: { label: 'Самый короткий список', title: 'Меньше всего опубликованных условий среди открытых маршрутов этого типа' },
    bestSourced: { label: 'Больше всего источников', title: 'Ссылается на наибольшее число официальных источников среди всех маршрутов' },
  },
  quiz: {
    heading: 'Какие маршруты вам подходят?',
    sub: 'Три быстрых ответа. Подходящие маршруты подсвечиваются; ничего не скрывается.',
    goal: 'Чем вы хотите заниматься?',
    goals: { any: 'Чем угодно', startup: 'Создать стартап', business: 'Вести бизнес', talent: 'Работать, опираясь на свой талант', study: 'Учиться' },
    budget: 'Средства, которые вы можете подтвердить',
    budgets: { any: 'Любая сумма', 25000: 'Примерно до USD 25 000', 100000: 'Примерно до USD 100 000', 500000: 'Примерно до USD 500 000' },
    passport: 'Ваш паспорт',
    passportOther: 'Другой паспорт',
    openOnly: 'Только открытые маршруты',
    reset: 'Начать заново',
    result: (n, total) => `${n} из ${total} маршрутов подходят под ваши ответы`,
    resultNone: 'Ни один маршрут не подходит под все три ответа. Попробуйте бо́льшую сумму или другую цель.',
    fitsStamp: 'Подходит',
  },
  filters: {
    search: 'Поиск маршрутов',
    searchPlaceholder: 'Страна, маршрут или ведомство',
    types: 'Тип маршрута',
    allTypes: 'Все типы',
    showing: (n, total) => `Показано ${n} из ${total} маршрутов`,
    empty: 'Ни один маршрут не соответствует этому поиску.',
    clear: 'Сбросить поиск и типы',
  },
  table: {
    caption: 'Все маршруты в данных VisaRoads: тип, статус, деньги, сроки рассмотрения, путь к ВНЖ, семья, условия и источники',
    scroll: 'Прокрутите вбок, чтобы увидеть все столбцы.',
    sortBy: (col) => `Сортировать: ${col}`,
    cols: {
      pick: 'Сравнить',
      route: 'Маршрут',
      type: 'Type',
      status: 'Status',
      money: 'Деньги',
      processing: 'Срок рассмотрения',
      pr: 'Путь к ВНЖ',
      family: 'Семья',
      criteria: 'Условия',
      sources: 'Источники',
    },
    sortable: { route: 'route', type: 'type', status: 'status', money: 'деньги (около USD)', criteria: 'число условий', sources: 'число источников' },
    pick: (name) => `Добавить ${name} к сравнению`,
    noMoney: 'В наших данных нет денежной строки',
    noProcessing: 'В наших данных не опубликовано',
    noFamily: 'В наших данных нет суммы для семьи',
    moreLines: (n) => `+ ${n} строк(и) о семье`,
    about: 'about',
    criteriaOf: (deciding) => `${deciding} решающих`,
    checked: (date) => `проверено ${date}`,
    unverified: 'Сумма ожидает официального подтверждения',
    blocked: (codes) => `Паспорта: ${codes} — маршрут закрыт`,
    guide: 'Читать путеводитель',
    agency: 'Решение принимает',
  },
  tray: {
    heading: 'Ваше сравнение',
    empty: 'Выберите до трёх маршрутов с помощью флажков в таблице, чтобы увидеть их рядом.',
    hint: (max) => `До ${max} маршрутов`,
    full: (max) => `Выбрано маршрутов: ${max}. Уберите один, чтобы добавить другой.`,
    remove: (name) => `Убрать ${name} из сравнения`,
    clear: 'Очистить',
    metrics: { usd: 'Первая денежная строка, около USD', criteria: 'Опубликованные условия', deciding: 'Решающие условия', sources: 'Официальные источники' },
    noValue: 'в наших данных нет',
    textRows: { processing: 'Срок рассмотрения', pr: 'Путь к ВНЖ', agency: 'Решение принимает' },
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
  title: 'Сравнение стран для стартап-визы',
  description: (routes: string, countries: string) =>
    `Сравните ${routes} маршрутов для стартапов, бизнеса, талантов и учёбы в ${countries} странах: деньги, сроки рассмотрения, путь к ВНЖ, семья и статус — по официальным источникам.`,
  crumbHome: 'Главная',
  crumb: 'Направления',
  h1: 'Все направления в сравнении',
  sub: 'В каждой стране своя оценивающая организация и свои критерии. Сопоставьте маршруты, найдите подходящие и откройте путеводитель по выбранному.',
  imageAlt: '',
};
