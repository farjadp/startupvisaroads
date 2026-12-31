// ============================================================================
// scripts/i18n/manifest-ru.ts
// Russian wave 1 (Farjad, 31 Dec 2026: «شروع کن. همه ایندکس بشن»): the ~10
// core pages and five route guides, as the English source files that hold
// their words. Each file is translated as a whole copy next to its source
// (X.ts → X.ru.ts), so /en and /fa never change; the ru page imports the copy.
//
// Left out on purpose:
//   · Netherlands: fact-checker (31 Dec 2026) found two wrong rules and stale
//     figures; it waits for Farjad's corrections in English first.
//   · Canada Start-up Visa pages: never translated (paused since 30 Jun 2026).
//   · lib/booking/*: booking logic belongs to the main session; only its copy
//     files are translated.
// `group: 'destinations-data'` is the 17-country comparison data behind
// /destinations; it is the largest item and is estimated separately.
// ============================================================================

export type ManifestEntry = {
  /** Page or shell area this file feeds. */
  page: string;
  src: string;
  /** Relative imports that must point at the Russian copies (applied before translation, by code). */
  renames?: Record<string, string>;
  group?: 'core' | 'guides' | 'shell' | 'destinations-data';
  /** Legal pages: Opus, never batched with a looser prompt, flagged for the lawyer. */
  legal?: boolean;
};

const P = 'app/[locale]/(public)';

export const RU_WAVE1: ManifestEntry[] = [
  // Shell: header, footer, buttons, metadata, UI catalogue
  { page: 'shell', src: 'content/silk-road/shell.ts', group: 'shell' },
  { page: 'shell', src: 'lib/nav.ts', group: 'shell' },
  { page: 'shell', src: 'messages/en.json', group: 'shell' },
  { page: 'shell', src: 'components/silk-road/buttons.ts', group: 'shell' },
  { page: 'shell', src: 'components/silk-road/journal/ui.ts', group: 'shell' },
  { page: 'shell', src: 'lib/pageMeta.ts', group: 'shell' },

  // Core pages
  { page: 'home', src: 'content/silk-road/home-en.ts', group: 'core' },
  { page: 'destinations', src: 'content/silk-road/route-compare.ts', group: 'core' },
  { page: 'destinations', src: 'components/silk-road/destinations/SrDestinationsPageEn.tsx', group: 'core', renames: { '@/content/silk-road/route-compare': '@/content/silk-road/route-compare.ru' } },
  { page: 'pricing', src: 'lib/pricing/chrome.ts', group: 'core' },
  { page: 'pricing', src: 'content/en/pricing-board.ts', group: 'core' },
  { page: 'pricing', src: 'components/pricing/PriceCard.tsx', group: 'core' },
  { page: 'contact', src: `${P}/contact/ContactEn.tsx`, group: 'core' },
  { page: 'contact', src: 'components/silk-road/company-en/SrContactEn.tsx', group: 'core' },
  { page: 'contact', src: 'components/silk-road/company-en/SrContactFormEn.tsx', group: 'core' },
  { page: 'book-meeting', src: 'content/en/booking.ts', group: 'core' },
  { page: 'book-meeting', src: 'content/en/booking-options.ts', group: 'core' },
  { page: 'book-meeting', src: 'components/silk-road/booking/own/ui.ts', group: 'core' },
  { page: 'about', src: 'content/about-en.ts', group: 'core' },
  { page: 'about', src: 'components/silk-road/company-en/SrAboutEn.tsx', group: 'core' },
  { page: 'about', src: 'components/silk-road/company-en/SrEnBands.tsx', group: 'core' },
  { page: 'about', src: 'components/silk-road/company-en/SrTeamEn.tsx', group: 'core' },
  { page: 'faq', src: `${P}/faq/en-faqs.ts`, group: 'core' },
  { page: 'faq', src: `${P}/faq/FaqEn.tsx`, group: 'core', renames: { './en-faqs': './en-faqs.ru' } },
  { page: 'mentorship', src: 'content/mentorship-en.ts', group: 'core' },
  { page: 'mentorship', src: 'content/mentorship-copy-en.ts', group: 'core' },
  { page: 'mentorship', src: 'components/silk-road/company-en/SrMentorshipEn.tsx', group: 'core' },
  { page: 'services', src: 'components/silk-road/company-en/SrServicesEn.tsx', group: 'core' },
  { page: 'privacy', src: `${P}/privacy/page.tsx`, group: 'core', legal: true },
  { page: 'terms', src: `${P}/terms/page.tsx`, group: 'core', legal: true },

  // Route guides (demand report 31 Dec 2026)
  { page: 'spain', src: `${P}/europe/spain/meta.ts`, group: 'guides' },
  { page: 'spain', src: `${P}/europe/spain/SpainWidgets.tsx`, group: 'guides' },
  { page: 'spain', src: `${P}/europe/spain/SpainEn.tsx`, group: 'guides', renames: { './SpainWidgets': './SpainWidgets.ru', './meta': './meta.ru' } },
  { page: 'spain', src: 'components/route/RouteWidgets.tsx', group: 'guides' },
  { page: 'usa-o-1a-eb-1a-niw', src: 'content/en/usa-o-1a-eb-1a-niw.ts', group: 'guides' },
  { page: 'usa-o-1a-eb-1a-niw', src: 'components/usa/usaAssessmentCopy.ts', group: 'guides' },
  { page: 'pnp/alberta', src: 'content/en/pnp-alberta.ts', group: 'guides' },
  { page: 'pnp/manitoba', src: 'content/en/pnp-manitoba.ts', group: 'guides' },
  { page: 'pnp/bc', src: 'content/en/pnp-bc.ts', group: 'guides' },
  { page: 'guides', src: 'components/guide/EnGuideLayout.tsx', group: 'guides' },

  // The comparison data behind /destinations (all 17 countries)
  ...['europe', 'canada-us', 'tr-il-ae', 'bg', 'au', 'es', 'at', 'ie', 'se', 'no'].map(
    (f): ManifestEntry => ({ page: 'destinations', src: `lib/routes-v2/${f}.ts`, group: 'destinations-data' }),
  ),
];

/** X.ts → X.ru.ts, messages/en.json → messages/ru.json. */
export function outPath(src: string, locale = 'ru'): string {
  if (src === 'messages/en.json') return `messages/${locale}.json`;
  return src.replace(/\.(tsx?|json)$/, `.${locale}.$1`);
}
