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
  allDestinations: { href: '/destinations', menuLabel: 'All destinations, compared', footerLabel: 'Compare all destinations' },
  ctaBand: {
    // components/ContactCTA.tsx (en), the box this band replaces.
    title: 'Questions about your route?',
    primary: { label: 'Find your route', href: '/which-path' },
    secondary: { label: 'Book a free session', href: '/book-meeting' },
  },
  ui: {
    skipToContent: 'Skip to main content',
    contactRowLabel: 'Ways to reach us',
    phone: 'Call',
    whatsapp: 'WhatsApp',
    telegramSupport: 'Support on Telegram',
    telegram: 'Telegram',
    telegramChannel: 'Telegram channel',
    socialLabel: 'Social media',
    footerContactLabel: 'Ways to reach us',
    footerPhoneLabel: 'Phone and WhatsApp',
    footerEmailLabel: 'Email',
    footerTelegramSupportShort: 'Support',
    footerTelegramChannelShort: 'Channel',
    footerOfficeLabel: 'Office',
    // messages/en.json Footer.address_1 / address_2.
    footerOffice: 'Financial District, Toronto, ON, Canada',
    footerAppsLabel: 'The VisaRoads app',
    footerLegalLabel: 'Legal',
    footerDisclaimer:
      'VisaRoads Inc. is an Ashavid company and gives business advice on international expansion and startup readiness. We are not immigration lawyers or licensed immigration consultants (RCICs), and we do not give legal advice or represent immigration cases. Our services are limited to business plans, financial models, market research and company structuring. All legal steps, visa applications and government forms must be handled by a licensed immigration lawyer or RCIC. We do not guarantee any visa; that decision rests solely with the government authorities concerned.',
    footerOwnership: 'An Ashavid Inc. company, registered in Ontario, Canada',
    appStore: { aria: 'Download the VisaRoads app on the App Store', small: 'Download on the', big: 'App Store' },
    googlePlay: { aria: 'Get the VisaRoads app on Google Play', small: 'Get it on', big: 'Google Play' },
  },
};

export function shellCopy(locale: string): ShellCopy {
  return locale === 'fa' ? FA : EN;
}
