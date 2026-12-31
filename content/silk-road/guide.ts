// ============================================================================
// content/silk-road/guide.ts
// The interface words of the website v2 programme guide (template 03,
// components/silk-road/guide/SrGuideLayout.tsx and its children), per locale,
// in the pattern of content/silk-road/shell.ts.
//
// Persian is the approved copy, unchanged: the strings that lived in the
// components, and programmeLabels (content/fa/silk-road-labels.ts). Phrases
// with a number or a date inside are kept as the pieces the components put
// around it, so the Persian markup is byte-for-byte what it was.
//
// English reuses what the live English guide already says
// (components/guide/EnGuideLayout.tsx, components/guide/visual/Detail.tsx,
// components/route/RouteProgress.tsx, components/ContactCTA.tsx,
// content/silk-road/shell.ts, messages/en.json). Labels with no English
// source are plain interface words, marked NEW below. No claims, no figures.
// ============================================================================
import { programmeLabels } from '@/content/fa/silk-road-labels';
import { faDate, isoDate, toPersianDigits } from '@/lib/fa/format';

/** 'ru' (31 Dec 2026): the English template, left to right, with the Russian words below. */
export type GuideLocale = 'fa' | 'en' | 'ru';

export type GuideCopy = {
  /** Breadcrumb root, and the JSON-LD breadcrumb's first item. */
  home: string;
  /** Hero itinerary card heading. */
  itinerary: string;
  /** Hero ghost button → the first steps stop. */
  seeSteps: string;
  /** Byline: author (null = no byline author in this locale). */
  byline: { by: string; author: string } | null;
  /** «آخرین بازبینی» / "Last reviewed" before the review date. */
  reviewed: string;
  /** Hero note that the figures were checked against official sources. */
  checked: string;
  stamp: { paused: string; closed: string; closedPassport: string };
  /** Hidden suffix of every link that opens a new window. */
  newWindow: string;
  /** The photograph between stops: the line on it (accent part in saffron; empty = none). */
  slogan: { plain: string; accent: string };
  facts: {
    aria: string;
    /** A visually hidden h2 over the facts (the live English guide has one); null = none. */
    heading: string | null;
    /** «n عدد دیگر؛ …» — the words after the count. */
    more: string;
    moreAria: string;
    note: string;
  };
  stop: {
    /** «بخش i از N» — the pieces around the two numbers. */
    counter: [string, string];
    task: { visual: string; check: string; steps: string; read: string };
    /** Toast when a stop completes; null = the generic `doneMessage`. */
    donePrefix: string | null;
    doneMessage: string;
    /** The plain fold: «ادامه‌ی این بخش · حدود n دقیقه» — pieces around the minutes — and its close label. */
    more: [string, string];
    close: string;
  };
  faq: {
    rail: string;
    eyebrow: string;
    heading: string;
    task: string;
    done: string;
    /** «پرسش‌های بیشتر (n)» — the pieces around the count — and the close label. */
    more: [string, string];
    moreClose: string;
  };
  sources: {
    eyebrow: string;
    heading: string;
    /** The sentence around the review date. */
    sentence: [string, string];
    stamp: string;
  };
  /** The booking band in the middle of the guide (SrMidGuideCta). */
  midCta: { eyebrow: string; heading: string; book: string; quiz: string };
  /** Downloads intro when the page has none (null = the component's own default). */
  downloadsIntro: string | null;
  videosIntro: string;
  closing: {
    eyebrow: string;
    heading: string;
    body: string;
    direct: string;
    telegram: string;
    open: string;
    whatsappRow: string;
    whatsapp: string;
    copy: { idle: string; done: string; failed: string };
  };
};

const FA: GuideCopy = {
  home: 'خانه',
  itinerary: 'مسیر شما در این صفحه',
  seeSteps: programmeLabels.seeSteps,
  byline: { by: 'نوشته‌ی ', author: 'فرجاد پ.د' },
  reviewed: 'آخرین بازبینی',
  checked: 'ارقام با منابع رسمی تطبیق داده شده',
  stamp: programmeLabels.stamp,
  newWindow: programmeLabels.newWindow,
  slogan: { plain: 'ما وکیل مهاجرتی نیستیم — ', accent: 'شما را برای پذیرش آماده می‌کنیم.' },
  facts: {
    aria: 'اعداد کلیدی این مسیر',
    heading: null,
    more: ' عدد دیگر؛ برای دیدن، کنار بکشید',
    moreAria: 'بقیه‌ی اعداد کلیدی',
    note: 'ارقام به تاریخ بازبینی این صفحه است و مرجع رسمی هر برنامه ممکن است آن‌ها را تغییر دهد.',
  },
  stop: {
    counter: ['بخش ', ' از '],
    task: {
      visual: 'این بخش را ببینید',
      check: 'شرایط را با خودتان بسنجید',
      steps: 'مراحل را تا آخر مرور کنید',
      read: 'این بخش را بخوانید',
    },
    donePrefix: 'خواندید: ',
    doneMessage: '',
    more: ['ادامه‌ی این بخش · حدود ', ' دقیقه'],
    close: 'بستن',
  },
  faq: {
    rail: 'سؤالات متداول',
    eyebrow: 'سؤال‌های پرتکرار',
    heading: 'سؤالات متداول',
    task: 'سؤال‌هایتان را باز کنید',
    done: 'خواندید: سؤالات متداول',
    more: ['پرسش‌های بیشتر (', ')'],
    moreClose: 'بستن این پرسش‌ها',
  },
  sources: {
    eyebrow: 'این ارقام از کجا آمده‌اند',
    heading: 'منابع رسمی',
    sentence: ['همه‌ی ارقام این صفحه در تاریخ ', ' با این صفحه‌ها تطبیق داده شده است. پیش از هر تصمیم، منبع را خودتان ببینید.'],
    stamp: programmeLabels.sourcesStamp,
  },
  midCta: {
    eyebrow: 'وسط راه',
    heading: 'سؤال درباره‌ی پرونده‌ی خودتان دارید؟ یک جلسه با منتور رزرو کنید.',
    book: 'رزرو جلسه با منتور',
    quiz: 'هنوز مسیرتان را نمی‌دانید؟',
  },
  downloadsIntro: 'گزارش‌ها و اینفوگرافیک‌هایی که این راهنما از آن‌ها ساخته شده — برای خواندن آفلاین و فرستادن برای هم‌بنیان‌گذارتان.',
  videosIntro: 'توضیح ویدیویی همین مسیر، از زبان فرجاد — با جزئیاتی که در متن جا نمی‌گیرد.',
  closing: {
    eyebrow: 'گفت‌وگو کنید',
    heading: 'هنوز مطمئن نیستید این مسیر برای شماست؟',
    body: 'ما وکیل مهاجرتی نیستیم — تیم و استارتاپ شما را برای پذیرش آماده می‌کنیم. وضعیتتان را بگویید تا صادقانه بگوییم این مسیر به شما می‌خورد یا نه.',
    direct: 'یا مستقیم با ما در تماس باشید',
    telegram: 'تلگرام',
    open: 'باز کردن',
    whatsappRow: 'واتساپ و تماس',
    whatsapp: 'واتساپ',
    copy: { idle: 'کپی', done: 'کپی شد', failed: 'کپی نشد' },
  },
};

const EN: GuideCopy = {
  home: 'Home', // EnGuideLayout crumbs
  itinerary: 'On this page', // EnGuideLayout side nav
  seeSteps: 'See the steps', // NEW
  // The live English guide has no byline author: none is added.
  byline: null,
  reviewed: 'Last reviewed:', // EnGuideLayout header
  checked: 'Figures checked against official sources', // NEW, from EnGuideLayout's sources sentence
  // lib/nav.ts English statuses ("paused"), capitalised for the stamp.
  stamp: { paused: 'Paused', closed: 'Closed', closedPassport: 'Closed' },
  newWindow: '(opens in a new tab)', // NEW
  // messages/en.json Hero subtitle, last sentence.
  slogan: { plain: 'We are not immigration lawyers.', accent: '' },
  facts: {
    aria: 'Key facts', // EnGuideLayout sr-only h2
    heading: 'Key facts',
    more: ' more; swipe to see them', // NEW
    moreAria: 'More key facts', // NEW
    note: 'Figures are as of the review date above; the official source for each can change them.', // EnGuideLayout
  },
  stop: {
    counter: ['Section ', ' of '], // NEW
    task: {
      visual: 'See this section', // NEW
      check: 'Check the requirements against yourself', // NEW (unused: the self-check is Persian only)
      steps: 'Walk through the steps', // NEW (unused: English keeps its numbered bullets as a list)
      read: 'Read this section', // NEW
    },
    donePrefix: null,
    doneMessage: 'Checkpoint reached', // RouteProgress RouteStop default
    more: ['Read the detail · about ', ' min'], // components/guide/visual/Detail.tsx (en)
    close: 'Close the detail', // Detail.tsx (en)
  },
  faq: {
    rail: 'FAQ', // EnGuideLayout side nav
    eyebrow: 'FAQ', // EnGuideLayout side nav
    heading: 'Frequently asked questions', // EnGuideLayout h2
    task: 'Open any question', // NEW
    done: 'Questions answered', // the English route guides' FAQ message
    more: ['More questions (', ')'], // EnGuideLayout
    moreClose: 'Hide these questions', // EnGuideLayout
  },
  sources: {
    eyebrow: 'Where these figures come from', // NEW
    heading: 'Official sources', // EnGuideLayout h2
    sentence: [
      'Every figure above was checked against these pages on ',
      '. Governments change thresholds without notice — confirm on the source before you act.',
    ], // EnGuideLayout
    stamp: 'Last reviewed', // EnGuideLayout header
  },
  midCta: {
    eyebrow: 'Halfway through',
    heading: 'A question about your own case? Book a session with a mentor.',
    book: 'Book a mentor session',
    quiz: 'Not sure which route fits?',
  },
  downloadsIntro: null,
  videosIntro: '',
  closing: {
    eyebrow: 'Talk to us', // components/ContactCTA.tsx (en)
    heading: 'Not sure this route is yours?', // EnGuideLayout closing h2
    body: 'We are not immigration lawyers.', // messages/en.json Hero subtitle
    direct: 'Ways to reach us', // content/silk-road/shell.ts (en)
    telegram: 'Telegram', // shell.ts (en)
    open: 'Open', // NEW
    whatsappRow: 'Phone and WhatsApp', // shell.ts (en) footerPhoneLabel
    whatsapp: 'WhatsApp', // shell.ts (en)
    copy: { idle: 'Copy', done: 'Copied', failed: 'Copy failed' }, // NEW
  },
};

/** Russian (31 Dec 2026): the English words above, translated; same blanks (null, '') where English has none. */
const RU: GuideCopy = {
  home: 'Главная',
  itinerary: 'На этой странице',
  seeSteps: 'Посмотреть шаги',
  byline: null,
  reviewed: 'Последняя проверка:',
  checked: 'Цифры сверены с официальными источниками',
  stamp: { paused: 'Приостановлена', closed: 'Закрыта', closedPassport: 'Закрыта' },
  newWindow: '(откроется в новой вкладке)',
  slogan: { plain: 'Мы не иммиграционные юристы.', accent: '' },
  facts: {
    aria: 'Ключевые факты',
    heading: 'Ключевые факты',
    more: ' ещё; пролистайте, чтобы увидеть',
    moreAria: 'Ещё ключевые факты',
    note: 'Цифры приведены на дату проверки, указанную выше; официальный источник каждой из них может их изменить.',
  },
  stop: {
    counter: ['Раздел ', ' из '],
    task: {
      visual: 'Посмотрите этот раздел',
      check: 'Сверьте требования с вашей ситуацией',
      steps: 'Пройдите по шагам',
      read: 'Прочитайте этот раздел',
    },
    donePrefix: null,
    doneMessage: 'Контрольная точка пройдена',
    more: ['Подробнее · около ', ' мин'],
    close: 'Закрыть подробности',
  },
  faq: {
    rail: 'Вопросы',
    eyebrow: 'Вопросы и ответы',
    heading: 'Частые вопросы',
    task: 'Откройте любой вопрос',
    done: 'Ответы получены',
    more: ['Ещё вопросы (', ')'],
    moreClose: 'Скрыть эти вопросы',
  },
  sources: {
    eyebrow: 'Откуда эти цифры',
    heading: 'Официальные источники',
    sentence: [
      'Каждая цифра выше сверена с этими страницами ',
      '. Государства меняют пороговые значения без предупреждения — проверьте источник, прежде чем действовать.',
    ],
    stamp: 'Последняя проверка',
  },
  midCta: {
    eyebrow: 'Половина пути',
    heading: 'Есть вопрос о вашей ситуации? Запишитесь на сессию с ментором (на английском языке).',
    book: 'Записаться на сессию с ментором',
    quiz: 'Не знаете, какой маршрут подходит?',
  },
  downloadsIntro: null,
  videosIntro: '',
  closing: {
    eyebrow: 'Свяжитесь с нами',
    heading: 'Не уверены, что этот маршрут — ваш?',
    body: 'Мы не иммиграционные юристы.',
    direct: 'Как с нами связаться',
    telegram: 'Telegram',
    open: 'Открыть',
    whatsappRow: 'Телефон и WhatsApp',
    whatsapp: 'WhatsApp',
    copy: { idle: 'Копировать', done: 'Скопировано', failed: 'Не удалось скопировать' },
  },
};

export function guideCopy(locale: GuideLocale = 'fa'): GuideCopy {
  if (locale === 'ru') return RU;
  return locale === 'en' ? EN : FA;
}

/** Numerals in the template's own labels: Persian digits in Persian, Latin in English. */
export function guideNum(n: number | string, locale: GuideLocale = 'fa'): string {
  return locale === 'fa' ? toPersianDigits(n) : String(n);
}

/** A review date for display: Jalali in Persian, "15 December 2026" in English. */
export function guideDate(date: string, locale: GuideLocale = 'fa'): string {
  if (locale === 'ru') return new Date(`${isoDate(date)}T12:00:00Z`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  if (locale !== 'en') return faDate(date);
  return new Date(`${isoDate(date)}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
