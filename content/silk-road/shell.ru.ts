// ============================================================================
// content/silk-road/shell.ts
// The words of the website v2 shell (header, mobile drawer, gold band,
// footer), per locale. Persian points at the approved copy in
// content/fa/silk-road.ts and silk-road-labels.ts, unchanged. English reuses
// what the live English site already says (components/ContactCTA.tsx,
// messages/en.json Footer); the disclaimer is the approved Persian v2 text
// (14 Dec 2026) in English. No new claims, no figures.
// ============================================================================
import { ctaBand as faCtaBand, ui as faUi } from '@/content/fa/silk-road';
import { destinationsLabels } from '@/content/fa/silk-road-labels';

export type ShellLocale = 'en' | 'fa';

export type ShellCopy = {
  dir: 'ltr' | 'rtl';
  /** Number formatting for counts in the menus. */
  numberLocale: string;
  logo: { header: string; footer: string; alt: string };
  /** The v2-only "all destinations" link in the menus and footer; null where that page does not exist. */
  allDestinations: { href: string; menuLabel: string; footerLabel: string } | null;
  ctaBand: { title: string; primary: { label: string; href: string }; secondary: { label: string; href: string } };
  ui: {
    skipToContent: string;
    contactRowLabel: string;
    phone: string;
    whatsapp: string;
    telegramSupport: string;
    telegram: string;
    telegramChannel: string;
    socialLabel: string;
    footerContactLabel: string;
    footerPhoneLabel: string;
    footerEmailLabel: string;
    footerTelegramSupportShort: string;
    footerTelegramChannelShort: string;
    footerOfficeLabel: string;
    footerOffice: string;
    footerAppsLabel: string;
    footerLegalLabel: string;
    footerDisclaimer: string;
    footerOwnership: string;
    appStore: { aria: string; small: string; big: string };
    googlePlay: { aria: string; small: string; big: string };
  };
};

const FA: ShellCopy = {
  dir: 'rtl',
  numberLocale: 'fa-IR',
  logo: { header: '/brand/visaroads-horizontal-reverse.svg', footer: '/brand/visaroads-horizontal-fa-reverse.svg', alt: 'ویزارود' },
  allDestinations: { href: '/destinations', menuLabel: destinationsLabels.navAll, footerLabel: destinationsLabels.footerAll },
  ctaBand: faCtaBand,
  ui: {
    skipToContent: faUi.skipToContent,
    contactRowLabel: faUi.contactRowLabel,
    phone: faUi.phone,
    whatsapp: faUi.whatsapp,
    telegramSupport: faUi.telegramSupport,
    telegram: faUi.telegram,
    telegramChannel: faUi.telegramChannel,
    socialLabel: faUi.socialLabel,
    footerContactLabel: faUi.footerContactLabel,
    footerPhoneLabel: faUi.footerPhoneLabel,
    footerEmailLabel: faUi.footerEmailLabel,
    footerTelegramSupportShort: faUi.footerTelegramSupportShort,
    footerTelegramChannelShort: faUi.footerTelegramChannelShort,
    footerOfficeLabel: faUi.footerOfficeLabel,
    footerOffice: faUi.footerOffice,
    footerAppsLabel: faUi.footerAppsLabel,
    footerLegalLabel: faUi.footerLegalLabel,
    footerDisclaimer: faUi.footerDisclaimer,
    footerOwnership: faUi.footerOwnership,
    appStore: { aria: 'دانلود اپ VisaRoads از اپ استور', small: 'دانلود از', big: 'اپ استور' },
    googlePlay: { aria: 'دانلود اپ VisaRoads از گوگل پلی', small: 'دانلود از', big: 'گوگل پلی' },
  },
};

const EN: ShellCopy = {
  dir: 'ltr',
  numberLocale: 'en-US',
  logo: { header: '/brand/visaroads-horizontal-reverse.svg', footer: '/brand/visaroads-horizontal-reverse.svg', alt: 'VisaRoads' },
  // /en/destinations: the route comparison (17 Dec 2026).
  allDestinations: { href: '/destinations', menuLabel: 'Все направления в сравнении', footerLabel: 'Сравнить все направления' },
  ctaBand: {
    // components/ContactCTA.tsx (en), the box this band replaces.
    title: 'Есть вопросы о вашем маршруте?',
    primary: { label: 'Найти свой маршрут', href: '/which-path' },
    secondary: { label: 'Записаться на бесплатную сессию', href: '/book-meeting' },
  },
  ui: {
    skipToContent: 'Перейти к основному содержанию',
    contactRowLabel: 'Как с нами связаться',
    phone: 'Позвонить',
    whatsapp: 'WhatsApp',
    telegramSupport: 'Поддержка в Telegram',
    telegram: 'Telegram',
    telegramChannel: 'Канал в Telegram',
    socialLabel: 'Социальные сети',
    footerContactLabel: 'Как с нами связаться',
    footerPhoneLabel: 'Телефон и WhatsApp',
    footerEmailLabel: 'Эл. почта',
    footerTelegramSupportShort: 'Поддержка',
    footerTelegramChannelShort: 'Канал',
    footerOfficeLabel: 'Офис',
    // messages/en.json Footer.address_1 / address_2.
    footerOffice: 'Financial District, Торонто, ON, Канада',
    footerAppsLabel: 'Приложение VisaRoads',
    footerLegalLabel: 'Правовая информация',
    footerDisclaimer:
      'VisaRoads Inc. — компания Ashavid, которая консультирует по вопросам международного расширения бизнеса и готовности стартапов. Мы не иммиграционные юристы и не лицензированные иммиграционные консультанты (RCIC), мы не даём юридических консультаций и не представляем иммиграционные дела. Наши услуги ограничены бизнес-планами, финансовыми моделями, исследованиями рынка и структурированием компаний. Все юридические действия, визовые заявления и государственные формы должен вести лицензированный иммиграционный юрист или RCIC. Мы не гарантируем получение визы: это решение принимают исключительно соответствующие государственные органы.',
    footerOwnership: 'Компания Ashavid Inc., зарегистрированная в Онтарио, Канада',
    appStore: { aria: 'Загрузите приложение VisaRoads в App Store', small: 'Загрузите в', big: 'App Store' },
    googlePlay: { aria: 'Скачайте приложение VisaRoads в Google Play', small: 'Доступно в', big: 'Google Play' },
  },
};

export function shellCopy(locale: string): ShellCopy {
  return locale === 'fa' ? FA : EN;
}
