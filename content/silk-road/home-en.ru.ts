// ============================================================================
// content/silk-road/home-en.ts
// AWAITING APPROVAL — English rendering of the approved Persian v2 home.
//
// The English website v2 home (components/silk-road/home/SrHome with
// locale="en", behind siteV2TemplateFor('en', 'home')). Farjad asked that the
// other languages follow the Persian site, so every block below is the
// Persian v2 home (content/fa/silk-road-home.ts, content/fa/silk-road.ts,
// content/fa/home.ts, content/fa/team.ts) in plain English, adapted for a
// reader who is not Iranian:
//   · nothing that speaks only to Iranian applicants (Iranian documents,
//     third-country biometrics, sanctions, Persian sessions, Telegram first);
//   · consultations are held in English;
//   · no new figure, claim, price or promise. Every number is already on the
//     Persian home or an existing English page; its source is noted beside it
//     (lib/silk-road/__tests__/home-en.test.ts holds the allow-list).
// Two blocks are live English copy, unchanged, because search reads them:
// the h1 (messages/en.json → Hero) and the FAQ (HOME_FAQ_EN, also the
// FAQPage JSON-LD the /en home has always emitted).
// Company naming: "VisaRoads Inc. is an Ashavid company".
// ============================================================================
import { MAIN_CONTACT, FOUNDER } from '@/content/contact';

export type EnCta = { label: string; href: string };

/**
 * The live English home FAQ (moved here unchanged from app/[locale]/(public)/page.tsx).
 * Rendered on the page and emitted as FAQPage, so both say the same thing.
 * No VisaRoads figure appears here, by rule: thresholds are the authorities'.
 */
export const HOME_FAQ_EN: { q: string; a: string }[] = [
  {
    q: 'Какой минимальный капитал нужен?',
    // CAD 300,000 / 500,000: the live English FAQ, citing content/en/pnp-alberta.ts and content/en/pnp-manitoba.ts.
    a: "Каждая программа устанавливает собственные пороги, а официальные цифры опубликованы на сайте соответствующего ведомства. В наших путеводителях по маршрутам они приводятся с источником рядом с каждой цифрой: например, Rural Entrepreneur Stream в Альберте требует чистых активов на CAD 300 000, а Entrepreneur Pathway в Манитобе — на CAD 500 000.",
  },
  {
    q: 'Вы гарантируете успех?',
    a: 'Добросовестно такого не может обещать никто. Мы проверяем ваш кейс до подачи и отказываемся от досье, которые, на наш взгляд, не готовы. Мы не называем шансы.',
  },
  {
    q: 'Можно ли взять с собой сооснователей?',
    a: "Часто да, но каждая программа устанавливает собственные правила о размере команды и о том, кто считается основателем. В каждом путеводителе по маршруту сказано, что допускает ведомство этой программы.",
  },
  {
    q: 'Сколько длится процесс?',
    a: "Это полностью зависит от маршрута, и мы не будем придумывать цифру. Если ведомство публикует срок рассмотрения, мы покажем его; если нет — как в случае канадской Start-up Visa, которая приостановлена, — назвать цифру нельзя.",
  },
];

/** The hero (content/fa/home.ts → hero, content/fa/silk-road.ts, content/fa/silk-road-home.ts). */
export const heroEn = {
  /** The live h1, unchanged: messages/en.json → Hero.title_first / title_second. The second line is the gold one. */
  headline: ['Startup Visa', 'менторство.'] as const,
  sub: 'Чтобы пройти предпринимательский маршрут, нужно уметь защитить свой бизнес. Вместе мы определяем подходящий маршрут, готовим бизнес-план и финансовую модель и репетируем вашу презентацию для оценивающей организации.',
  /** Label: messages/en.json → Hero.cta. Path: the Persian hero's /which-path. */
  primary: { label: 'Найти свой маршрут', href: '/which-path' } as EnCta,
  /** content/fa/team.ts → hero.cta («گفت‌وگو با تیم» → /contact). */
  secondary: { label: 'Поговорить с командой', href: '/contact' } as EnCta,
  /** /en/which-path's own line ("Free · 7 questions · 3 minutes"): the English /which-path is still the seven-question assessment. */
  note: 'Бесплатно · 7 вопросов · 3 минуты',
  positioning: 'Бизнес-менторство, а не иммиграционные юридические услуги. Решение о допуске принимает оценивающая организация.',
  /** content/fa/silk-road.ts → imageAlt.home. */
  imageAlt: 'Тёмно-синяя дорожная сумка с жёлтой биркой на железнодорожной платформе',
  roadmap: {
    heading: 'От идеи до питча, который можно защитить',
    /** content/fa/silk-road-home.ts → heroIntro. */
    intro: 'Команда менторов по стартапам и стартап-визам: от идеи до MVP и выхода на международные рынки.',
    steps: [
      { n: '01', title: 'Определить маршрут', body: "Мы сопоставляем вашу команду, продукт и ресурсы с критериями страны назначения.", output: 'Выбор маршрута и пробелы, которые нужно закрыть' },
      { n: '02', title: 'Описать бизнес', body: 'Мы превращаем ваши бизнес-предположения в ясный план и цифры, которые вы сможете объяснить.', output: 'Бизнес-план и финансовая модель' },
      { n: '03', title: 'Подготовиться к презентации', body: 'Мы репетируем питч, пока вы не будете готовы к вопросам о рынке, конкурентах и выручке.', output: 'Питч-дек и подготовка к собеседованию' },
    ],
    cta: { label: 'О программе менторства', href: '/mentorship' } as EnCta,
  },
  routesLabel: 'Маршруты, к которым вы готовитесь',
  /** The Persian hero's four route chips, on their English paths (lib/nav.ts → NAV.en). */
  routes: [
    { label: 'Дания', href: '/country/denmark' },
    { label: 'Нидерланды', href: '/europe/netherlands' },
    { label: 'Финляндия', href: '/country/finland' },
    { label: 'Канада', href: '/pnp' },
  ] as EnCta[],
};

/** content/fa/home.ts → ticker. */
export const tickerEn = ['Бизнес-план', 'Финансовая модель', 'Питч-дек', 'Подготовка к собеседованию', 'Выбор маршрута'];

/**
 * «ما که هستیم» (content/fa/silk-road-home.ts → proof): Farjad's own figures,
 * given for the home page on 15 Dec 2026. Same values, same order.
 */
export const proofEn = {
  eyebrow: 'Кто мы',
  heading: 'Специалисты по стартапам — от идеи до международного рынка',
  lead: 'Мы — команда менторов по стартапам и стартап-визам. Мы готовим команды к выходу на международные рынки; наша специализация — путь от идеи до MVP, и международные рынки мы знаем изнутри.',
  stats: [
    { value: 5, prefix: '', suffix: ' лет', label: 'на этом рынке' },
    { value: 50, prefix: '', suffix: '+', label: 'команд по стартап-визам прошли наше менторство' },
    { value: 30, prefix: 'около ', suffix: '', label: 'других команд — только стартап-менторство' },
    { value: 300, prefix: 'около ', suffix: '', label: 'основателей в этих командах' },
    { value: 5000, prefix: '', suffix: '+', label: 'онлайн-сессий за последние четыре года; 99% наших сессий проходят онлайн' },
    // Persian: «حدود ۵ میلیون دلار» — Canadian dollars, confirmed by Farjad on 15 Dec 2026.
    { value: 5, prefix: 'около CA$', suffix: ' млн', label: 'привлекли наши команды' },
  ],
  declined: { value: 300, text: 'Мы отказали почти 300 командам. Мы делаем ставку на качество и на настоящие команды.' },
};

/** «ما دقیقاً چه کار می‌کنیم؟» as five stops (content/fa/silk-road-home.ts → journey; weeks from content/fa/mentorship.ts). */
export const journeyEn = {
  heading: 'Что именно мы делаем?',
  lead: 'VisaRoads — программа менторства для стартап-команд, которые подают заявки по маршрутам стартап-виз и предпринимательской иммиграции: Дания, Нидерланды, Финляндия и Канада. Мы не ведём иммиграционные дела; мы делаем так, чтобы ваше дело стоило подавать.',
  bringLabel: 'Что вы приносите',
  getLabel: 'Что вы получаете',
  listLabel: 'Как мы с вами работаем',
  stepOf: 'Шаг {i} из {n}',
  steps: [
    {
      title: 'Бесплатный разговор',
      when: 'Перед началом',
      bring: 'Ваша идея или бизнес, ваша команда и ваши вопросы.',
      get: 'Ясное понимание того, где вы находитесь сейчас, и следующий шаг.',
      link: { label: 'Записаться на звонок', href: '/book-meeting' },
    },
    {
      title: 'Выбор маршрута',
      when: 'Неделя 1',
      bring: 'Ваша команда, продукт, язык и капитал — такие, какие есть сегодня.',
      get: 'Честная диагностика и маршрут, подходящий к вашей ситуации. Если маршрут вам не подходит, мы скажем об этом на той же неделе.',
      link: { label: 'Найти свой маршрут', href: '/which-path' },
    },
    {
      title: 'Пакет документов для заявки',
      when: 'Недели 2–6',
      bring: 'Ваши цифры, ваши клиенты и подтверждения спроса на рынке.',
      get: "Бизнес-план, финансовая модель и питч-дек на уровне, которого ждёт оценивающая организация страны назначения.",
    },
    {
      title: 'Подготовка к собеседованию',
      when: 'Неделя 7',
      bring: 'Время на репетиции — на английском языке.',
      get: 'Имитация оценочной встречи с реальными вопросами, которые задают эксперты.',
    },
    {
      title: 'Подача в оценивающую организацию',
      when: 'Неделя 8',
      bring: "Готовый пакет и документы команды.",
      get: "Вместе мы готовим и отправляем вашу бизнес-заявку в оценивающую организацию страны назначения, а вы уходите с планом выхода на рынок на ближайшие месяцы.",
    },
  ] as { title: string; when: string; bring: string; get: string; link?: EnCta }[],
  /** content/fa/home.ts → service.cta («برنامه‌ی هشت هفته‌ای منتورشیپ»). */
  cta: { label: 'Восьминедельная программа менторства', href: '/mentorship' } as EnCta,
};

/** The atlas head (content/fa/silk-road-home.ts → atlasHead). /en/destinations does not exist, so there is no "all destinations" link. */
export const atlasHeadEn = {
  heading_1: 'У каждой страны назначения —',
  heading_2: 'своя оценивающая организация.',
  sub: 'В каждой стране своя оценивающая организация и свои критерии. Подготовка к датской комиссии — не то же самое, что подготовка к канадской провинции, и наша первая задача — вместе с вами выбрать правильный маршрут.',
  scrollBack: 'Предыдущие направления',
  scrollMore: 'Другие направления',
  label: 'Направления',
};

/**
 * The atlas strips: the Persian atlas's destinations on their English paths
 * (lib/nav.ts → NAV.en), with the same licensed photos (public/fa/img) and
 * the Persian alt text in English. Israel, which the Persian home leaves out
 * because the route is closed to Iranian passports, is shown here.
 * Body and link text come from each English guide's own metadata
 * (lib/silk-road/atlas-en.ts), never from this file.
 */
export const atlasDestinationsEn: { key: string; name: string; href: string; statusFrom?: string; image: string; imageAlt: string }[] = [
  { key: 'denmark', name: 'Дания', href: '/country/denmark', image: 'denmark', imageAlt: 'Гавань Нюхавн, Копенгаген, Дания' },
  { key: 'netherlands', name: 'Нидерланды', href: '/europe/netherlands', image: 'netherlands', imageAlt: 'Узкие дома вдоль канала, Амстердам, Нидерланды' },
  { key: 'finland', name: 'Финляндия', href: '/country/finland', image: 'finland', imageAlt: 'Кафедральный собор Хельсинки, Финляндия' },
  { key: 'estonia', name: 'Эстония', href: '/europe/estonia', image: 'estonia', imageAlt: "Мощёная улица в Старом городе Таллина, Эстония" },
  { key: 'italy', name: 'Италия', href: '/country/italy', image: 'italy', imageAlt: 'Флоренция и река Арно, Италия' },
  { key: 'spain', name: 'Испания', href: '/europe/spain', image: 'spain', imageAlt: 'Здание Метрополис на Гран-Виа, Мадрид, Испания' },
  { key: 'belgium', name: 'Бельгия', href: '/europe/belgium', image: 'belgium', imageAlt: 'Панорама Антверпена с собором Антверпенской Богоматери, Бельгия' },
  { key: 'bulgaria', name: 'Болгария', href: '/europe/bulgaria', image: 'bulgaria', imageAlt: 'Купола собора Александра Невского, София, Болгария' },
  { key: 'uk', name: 'Великобритания', href: '/uk/innovator-founder', image: 'uk', imageAlt: 'Здание Парламента и Биг-Бен за Вестминстерским мостом и Темзой, Лондон, Великобритания' },
  { key: 'canada', name: 'Канада', href: '/pnp', statusFrom: '/startup-visa-canada', image: 'pnp', imageAlt: 'Озеро в тумане в национальном парке Банф, Альберта, Канада' },
  { key: 'usa', name: 'США', href: '/country/usa', image: 'usa', imageAlt: 'Западный фасад Капитолия США, Вашингтон, округ Колумбия' },
  { key: 'chile', name: 'Чили', href: '/start-up-chile', image: 'chile', imageAlt: 'Панорама Сантьяго на фоне Анд, Чили' },
  { key: 'turkey', name: 'Турция', href: '/country/turkey', image: 'turkey', imageAlt: 'Панорама Стамбула на берегу Босфора, Турция' },
  { key: 'australia', name: 'Австралия', href: '/country/australia', image: 'australia', imageAlt: 'Сиднейский оперный театр и мост Харбор-Бридж на закате, Австралия' },
  { key: 'israel', name: 'Израиль', href: '/country/israel', image: 'israel', imageAlt: 'Панорама Тель-Авива и скалистый берег, Израиль' },
];

/** Suffix of an atlas strip's guide link: "Denmark Startup Visa guide". */
export const atlasGuideSuffix = 'guide';

/**
 * The live English home's Canada row, unchanged (its five province links and
 * its label), now under the atlas.
 */
export const canadaProvincesEn = {
  label: 'Канада · Entrepreneur PNP',
  ariaLabel: 'Предпринимательские программы провинций Канады',
  links: [
    { label: 'Альберта', href: '/pnp/alberta' },
    { label: 'Манитоба', href: '/pnp/manitoba' },
    { label: 'Новая Шотландия', href: '/pnp/nova-scotia' },
    { label: 'Нью-Брансуик', href: '/pnp/new-brunswick' },
    { label: 'Остров Принца Эдуарда', href: '/pnp/pei' },
  ] as EnCta[],
};

/**
 * The band under the atlas. The Persian band describes the Persian route map;
 * the English /which-path is still the seven-question assessment, so the band
 * uses its English words (lib/nav.ts → NAV.en.start.quiz, /en/which-path).
 */
export const quizBandEn = {
  card: {
    eyebrow: 'Бесплатно · 7 вопросов · 3 минуты',
    title: 'Не знаете, с чего начать?',
    body: 'Семь вопросов о команде, деньгах и сроках. В ответ вы получите рекомендуемый маршрут.',
    href: '/which-path',
  },
  action: 'Подобрать маршрут',
};

/** The team band (content/fa/team.ts → hero, content/fa/silk-road-home.ts → founderNote). */
export const teamEn = {
  eyebrow: 'Команда · VisaRoads',
  headline: 'Люди по ту сторону стола',
  sub: 'Каждый из нас создавал, масштабировал или оценивал компании. Мы не иммиграционные юристы: мы находимся на бизнес-стороне стола и готовим основателей к оценке уполномоченными организациями и инвестиционными комитетами.',
  founder: {
    quote: 'Эксперт сначала читает ваш бизнес, а потом анкету.',
    body: [
      'Для многих агентств вы — номер досье. Для нас вы — основатель, которому предстоит сесть перед комиссией и защищать бизнес, и наша задача — подготовить вас к этой встрече.',
      'Когда я создавал свою первую компанию, обратиться за такой помощью было некуда. Поэтому я и создал VisaRoads.',
    ],
    name: 'Farjad',
    role: 'Основатель · VisaRoads',
    /** The Persian note links his Telegram; English readers get LinkedIn (content/contact.ts → FOUNDER) and the main WhatsApp line. */
    linkedin: { label: 'Farjad в LinkedIn', href: FOUNDER.linkedin } as EnCta,
  },
  listLabel: 'Участники команды',
  talk: { label: 'Поговорить с командой', href: '/contact' } as EnCta,
  all: { label: 'Вся команда', href: '/team' } as EnCta,
  photoAlt: (name: string) => `Фото: ${name}`,
};

/** content/fa/home.ts → journal. */
export const journalEn = {
  label: 'Журнал',
  heading_1: 'Свежая',
  heading_2: 'аналитика.',
  all: 'Все статьи',
  cover: 'Журнал',
};

/** content/fa/silk-road.ts → liveHome (FAQ heading and its link). The items are HOME_FAQ_EN. */
export const faqHeadEn = {
  heading: 'Частые вопросы',
  all: { label: 'Все часто задаваемые вопросы', href: '/faq' } as EnCta,
};

export type EnChannel = {
  icon: 'telegram' | 'phone' | 'map' | 'booking' | 'email';
  title: string;
  body: string;
  cta: EnCta;
  external?: boolean;
};

/**
 * «پنج راه برای رسیدن به ما» (content/fa/silk-road-home.ts → channels), in an
 * order for a reader who does not live on Telegram: the free session first,
 * then phone, email, the assessment and Telegram. The Persian webinar card is
 * left out: /en/webinar is a Persian-language meetup.
 */
export const channelsEn = {
  label: 'Начать разговор',
  heading: 'Пять способов связаться с нами',
  items: [
    {
      icon: 'booking',
      title: 'Бесплатная консультация',
      body: 'Индивидуальная сессия о вашей ситуации и дальнейшем пути — бесплатно и на английском языке.',
      cta: { label: 'Записаться на сессию', href: '/book-meeting' },
    },
    {
      icon: 'phone',
      title: 'WhatsApp и телефон',
      body: 'Наша основная линия для звонков и WhatsApp.',
      cta: { label: MAIN_CONTACT.phone, href: MAIN_CONTACT.whatsapp },
      external: true,
    },
    {
      icon: 'email',
      title: 'Электронная почта',
      body: 'Для всего, что длиннее короткого вопроса.',
      cta: { label: MAIN_CONTACT.email, href: `mailto:${MAIN_CONTACT.email}` },
    },
    {
      icon: 'map',
      title: 'Найти свой маршрут',
      body: 'Семь вопросов о команде, деньгах и сроках. В ответ вы получите рекомендуемый маршрут.',
      cta: { label: 'Найти мой маршрут', href: '/which-path' },
    },
    {
      icon: 'telegram',
      title: 'Telegram',
      body: 'Задайте короткий вопрос в чате.',
      cta: { label: MAIN_CONTACT.telegramHandle, href: MAIN_CONTACT.telegram },
      external: true,
    },
  ] as EnChannel[],
};

/**
 * The closing band (content/fa/silk-road-home.ts → homeClosing). The free
 * session: /en/book-meeting ("Free 60 Min Appointments", "Google Meet").
 */
export const closingEn = {
  kicker: 'Принимаем новые команды',
  title: "Давайте посвятим час вашей команде",
  body: 'Первая сессия бесплатная, проходит онлайн в Google Meet и на английском языке. Вместе мы разберём вашу команду и ваш бизнес и определим следующий шаг. Если у вас короткий вопрос, напишите в WhatsApp.',
  primary: { label: 'Записаться на бесплатную сессию', href: '/book-meeting' } as EnCta,
  secondary: { label: 'Написать нам в WhatsApp', href: MAIN_CONTACT.whatsapp } as EnCta,
};

/** Interface words with no claim. */
export const uiEn = {
  motionPause: 'Остановить анимацию',
  motionResume: 'Возобновить анимацию',
};
