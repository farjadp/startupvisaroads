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

import fs from 'node:fs';
import path from 'node:path';

export type ManifestEntry = {
  /** Page or shell area this file feeds. */
  page: string;
  src: string;
  /** Relative imports that must point at the Russian copies (applied before translation, by code). */
  renames?: Record<string, string>;
  group?: 'core' | 'guides' | 'shell' | 'destinations-data';
  /** Literal code replacements applied after renames (e.g. ['`${SITE_URL}/en', '`${SITE_URL}/ru']). */
  replace?: [string, string][];
  /**
   * Literal replacements on the translated output, for strings the slots do
   * not reach (assignments, helper code). Checked by the fact lock like the rest.
   */
  post?: [string, string][];
  /** Legal pages: Opus, never batched with a looser prompt, flagged for the lawyer. */
  legal?: boolean;
};

const P = 'app/[locale]/(public)';

export const RU_WAVE1: ManifestEntry[] = [
  // Shell: header, footer, buttons, metadata, UI catalogue
  { page: 'shell', src: 'content/silk-road/shell.ts', group: 'shell' },
  { page: 'shell', src: 'lib/nav.ts', group: 'shell', post: [["label: 'High Impact Start-up Pilot (пилотная программа)', status: 'announced' }", "label: 'High Impact Start-up Pilot (пилотная программа)', status: 'объявлена' }"], ["label: 'Start-Up Visa (стартап-виза)', status: 'paused' }", "label: 'Start-Up Visa (стартап-виза)', status: 'приостановлена' }"], ["action: 'Find my route',", "action: 'Подобрать маршрут',"]] },
  { page: 'shell', src: 'messages/en.json', group: 'shell' },
  // components/silk-road/buttons.ts: class strings only, nothing to translate (31 Dec 2026).
  { page: 'shell', src: 'components/silk-road/journal/ui.ts', group: 'shell' },
  { page: 'shell', src: 'lib/pageMeta.ts', group: 'shell' },

  // Core pages
  { page: 'home', src: 'content/silk-road/home-en.ts', group: 'core', post: [["action: 'Find my route',", "action: 'Подобрать маршрут',"], ["role: 'Founder · VisaRoads',", "role: 'Основатель · VisaRoads',"]] },
  { page: 'destinations', src: 'content/silk-road/route-compare.ts', group: 'core', post: [["type: 'Type',", "type: 'Тип',"], ["status: 'Status',", "status: 'Статус',"], ["sortable: { route: 'route', type: 'type', status: 'status',", "sortable: { route: 'маршрут', type: 'тип', status: 'статус',"], ["once: 'one-off', year: 'за год'", "once: 'единовременно', year: 'за год'"], ["prevYearIncome: 'previous-year income'", "prevYearIncome: 'доход за прошлый год'"], ["usdBasis: { once: 'one-off'", "usdBasis: { once: 'единовременно'"], ["prevYear: 'previous-year income'", "prevYear: 'доход за прошлый год'"]] },
  // SrDestinationsPageEn.tsx: replaced by the hand-written SrDestinationsPageRu.tsx (31 Dec 2026).
  { page: 'pricing', src: 'lib/pricing/chrome.ts', group: 'core' },
  { page: 'pricing', src: 'content/en/pricing-board.ts', group: 'core' },
  // components/pricing/PriceCard.tsx: /ru/pricing is held (admin-edited document has en/fa fields only).
  { page: 'contact', src: `${P}/contact/ContactEn.tsx`, group: 'core' },
  { page: 'contact', src: 'components/silk-road/company-en/SrContactEn.tsx', group: 'core', renames: { './words': './words.ru', './SrEnBands': './SrEnBands.ru', './SrContactFormEn': './SrContactFormEn.ru' }, replace: [["<SrCopyEmail email={email} />", "<SrCopyEmail email={email} ru />"], ['<SrTeamRoster variant="full" locale="en"', '<SrTeamRoster variant="full" locale="ru"']] },
  { page: 'contact', src: 'components/silk-road/company-en/SrContactFormEn.tsx', group: 'core', renames: { '@/lib/silk-road/contact-en': '@/lib/silk-road/contact-ru' }, replace: [["trackLead('contact', 'en',", "trackLead('contact', 'ru',"]], post: [["const req = 'required';", "const req = 'обязательно';"]] },
  { page: 'book-meeting', src: 'content/en/booking.ts', group: 'core', post: [["loading: 'Loading free times',", "loading: 'Загружаем свободное время',"], ["loading: 'Opening your booking',", "loading: 'Открываем вашу запись',"]] },
  { page: 'book-meeting', src: 'content/en/booking-options.ts', group: 'core' },
  // components/silk-road/booking/own/ui.ts: class strings only, nothing to translate (31 Dec 2026).
  { page: 'about', src: 'content/about-en.ts', group: 'core', post: [["heroBeliefMark: 'geography-agnostic',", "heroBeliefMark: 'независим от географии',"]] },
  { page: 'about', src: 'components/silk-road/company-en/SrAboutEn.tsx', group: 'core', renames: { '@/content/about-en': '@/content/about-en.ru', './words': './words.ru', './SrEnBands': './SrEnBands.ru' }, replace: [['<SrTeamRoster variant="compact" locale="en"', '<SrTeamRoster variant="compact" locale="ru"']] },
  { page: 'about', src: 'components/silk-road/company-en/SrEnBands.tsx', group: 'core' },
  { page: 'about', src: 'components/silk-road/company-en/SrTeamEn.tsx', group: 'core' },
  { page: 'faq', src: `${P}/faq/en-faqs.ts`, group: 'core' },
  { page: 'faq', src: `${P}/faq/FaqEn.tsx`, group: 'core', renames: { './en-faqs': './en-faqs.ru' }, replace: [['`${SITE_URL}/en${FAQ_PATH}`', '`${SITE_URL}/ru${FAQ_PATH}`'], ["url: PAGE_URL, locale: 'en' }", "url: PAGE_URL, locale: 'ru' }"], ['url: `${SITE_URL}/en` }', 'url: `${SITE_URL}/ru` }'], ["fullAnswer(f) })), 'en')", "fullAnswer(f) })), 'ru')"], ['<FaqSearch total={ALL_FAQS.length} />', '<FaqSearch total={ALL_FAQS.length} ru />']] },
  { page: 'mentorship', src: 'content/mentorship-en.ts', group: 'core', post: [["role: 'Risk & Investment',", "role: 'Риски и инвестиции',"]] },
  { page: 'mentorship', src: 'content/mentorship-copy-en.ts', group: 'core', renames: { './team': './team-size.ru' } },
  { page: 'mentorship', src: 'components/silk-road/company-en/SrMentorshipEn.tsx', group: 'core', renames: { '@/content/mentorship-en': '@/content/mentorship-en.ru', '@/content/mentorship-copy-en': '@/content/mentorship-copy-en.ru', './words': './words.ru', './SrEnBands': './SrEnBands.ru' }, replace: [['<SrTeamRoster variant="compact" locale="en"', '<SrTeamRoster variant="compact" locale="ru"']] },
  { page: 'services', src: 'components/silk-road/company-en/SrServicesEn.tsx', group: 'core', renames: { './words': './words.ru', './SrEnBands': './SrEnBands.ru' } },
  { page: 'privacy', src: `${P}/privacy/page.tsx`, group: 'core', legal: true, renames: { '@/lib/pageMeta': '@/lib/pageMeta.ru' }, replace: [['import PrivacyPageRu, { generateMetadata as generateMetadataRu } from \'./page.ru\';\n', ''], ['  if (locale === \'ru\') return generateMetadataRu({ params });\n', ''], ['  if (locale === \'ru\') return PrivacyPageRu({ params });\n', ''], ['<ConsentSettingsButton locale="en"', '<ConsentSettingsButton locale="ru"']], post: [["<h1 className=\"font-serif text-[8vw] leading-[0.85] tracking-tighter mb-12\">", "<h1 className=\"font-serif text-[length:min(6vw,5.75rem)] leading-[0.85] tracking-tighter mb-12\">"]] },
  { page: 'terms', src: `${P}/terms/page.tsx`, group: 'core', legal: true, renames: { '@/lib/pageMeta': '@/lib/pageMeta.ru' }, replace: [['import TermsPageRu, { generateMetadata as generateMetadataRu } from \'./page.ru\';\n', ''], ['  if (locale === \'ru\') return generateMetadataRu({ params });\n', ''], ['  if (locale === \'ru\') return TermsPageRu({ params });\n', '']], post: [["<h1 className=\"font-serif text-[8vw] leading-[0.85] tracking-tighter mb-12\">", "<h1 className=\"font-serif text-[length:min(8vw,7.5rem)] leading-[0.85] tracking-tighter mb-12\">"], [">CLAUSE {String(n).padStart(2, '0')}<", ">ПУНКТ {String(n).padStart(2, '0')}<"]] },

  // Route guides (demand report 31 Dec 2026)
  { page: 'spain', src: `${P}/europe/spain/meta.ts`, group: 'guides' },
  { page: 'spain', src: `${P}/europe/spain/SpainWidgets.tsx`, group: 'guides', renames: { '@/components/route/RouteWidgets': '@/components/route/RouteWidgets.ru' }, replace: [["toLocaleString('en')", "toLocaleString('ru-RU')"]] },
  { page: 'spain', src: `${P}/europe/spain/SpainEn.tsx`, group: 'guides', renames: { '@/components/guide/visual': '@/components/guide/visual/ru', './SpainWidgets': './SpainWidgets.ru', './meta': './meta.ru', '@/lib/pageMeta': '@/lib/pageMeta.ru', '@/components/route/RouteWidgets': '@/components/route/RouteWidgets.ru' }, replace: [["import { SR_ROUTE_THEME } from '@/lib/silk-road/guide';", "import { SR_ROUTE_THEME, SR_ROUTE_LABELS_RU } from '@/lib/silk-road/guide';"], ['theme={v2 ? SR_ROUTE_THEME : THEME}>', 'theme={v2 ? SR_ROUTE_THEME : THEME} labels={SR_ROUTE_LABELS_RU}>'], ['`${SITE_URL}/en${SPAIN_EN.path}`', '`${SITE_URL}/ru${SPAIN_EN.path}`'], ["inLanguage: 'en',", "inLanguage: 'ru',"], ["url: PAGE_URL, locale: 'en' }", "url: PAGE_URL, locale: 'ru' }"], ['url: `${SITE_URL}/en` }', 'url: `${SITE_URL}/ru` }'], ['url: `${SITE_URL}/en/country` }', 'url: `${SITE_URL}/ru/country` }'], ["f.a })), 'en')", "f.a })), 'ru')"]], post: [["{s.checked ?? '29 Oct 2026'}", "{s.checked ?? '29 октября 2026 г.'}"], ["sub: 'then 2-year renewals'", "sub: 'затем продления на 2 года'"]] },
  {
    page: 'spain',
    src: 'components/route/RouteWidgets.tsx',
    group: 'guides',
    replace: [["toLocaleString('en')", "toLocaleString('ru-RU')"]],
    post: [
      // The English number words, in Russian.
      ["const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];", "const WORDS = ['', 'одно', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь'];"],
      ["const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];", "const WORDS = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'];"],
      ["title = 'Strong on paper';", "title = 'На бумаге — сильная позиция';"],
      ["title = 'Close, with gaps';", "title = 'Близко, но есть пробелы';"],
      ["title = 'Not ready yet';", "title = 'Пока не готовы';"],
      ['`Missing: ${missing.join', '`Не хватает: ${missing.join'],
      // «г.» (год) is the same for every number: no English plural «s». Same code shape, so the fact lock holds.
      ["const more = (n: number) => `${n} г.${n > 1 ? 's' : ''}`;", "const more = (n: number) => `${n} г.${n > 1 ? '' : ''}`;"],
      ["copy.citizenship.languageQuestion ?? 'Language requirement'", "copy.citizenship.languageQuestion ?? 'Языковое требование'"],
    ],
  },
  { page: 'usa-o-1a-eb-1a-niw', src: 'content/en/usa-o-1a-eb-1a-niw.ts', group: 'guides', renames: { '@/lib/usa/travel-ban': '@/lib/usa/travel-ban.ru' } },
  { page: 'usa-o-1a-eb-1a-niw', src: 'components/usa/usaAssessmentCopy.ts', group: 'guides' },
  { page: 'pnp/alberta', src: 'content/en/pnp-alberta.ts', group: 'guides', post: [["value: '3 years as owner-manager',", "value: '3 года владельцем-управляющим',"]] },
  { page: 'pnp/manitoba', src: 'content/en/pnp-manitoba.ts', group: 'guides' },
  { page: 'pnp/bc', src: 'content/en/pnp-bc.ts', group: 'guides', post: [["/ fewer than 5'", "/ менее 5'"], ["value: '30 / 60 days',", "value: '30 / 60 дней',"], ["label: 'non-refundable fee' }", "label: 'невозвратный сбор' }"], ["value: '3 years as owner-manager or 4 years as senior manager',", "value: '3 года владельцем-управляющим или 4 года старшим руководителем',"], ["label: 'location of a possible in-person interview'", "label: 'место возможного очного собеседования'"]] },
  { page: 'guides', src: 'components/guide/EnGuideLayout.tsx', group: 'guides', replace: [['const url = `${SITE_URL}/en${page.path}`;', 'const url = `${SITE_URL}/ru${page.path}`;'], ["inLanguage: 'en',", "inLanguage: 'ru',"], ["f.a })), 'en')] : []),", "f.a })), 'ru')] : []),"], ['url: `${SITE_URL}/en${c.path}` })', 'url: `${SITE_URL}/ru${c.path}` })'], ["toLocaleDateString('en-CA',", "toLocaleDateString('ru-RU',"]] },

  // The comparison data behind /destinations: only the fields the table
  // shows, extracted by scripts/i18n/routes-v2-extract.ts (the route files
  // themselves are never copied).
  { page: 'destinations', src: 'content/i18n/routes-v2.json', group: 'destinations-data' },
];

/**
 * The source as the translator sees it: the manifest's import renames applied
 * by code first (quoted module specifiers only), then any literal code
 * replacements (`replace`, e.g. a hard-coded /en URL), so the fact lock
 * compares the translation against exactly what was translated.
 */
export function prepared(e: ManifestEntry, root = process.cwd()): string {
  let src = fs.readFileSync(path.join(root, e.src), 'utf8');
  for (const [from, to] of Object.entries(e.renames ?? {})) src = src.split(`'${from}'`).join(`'${to}'`);
  for (const [from, to] of e.replace ?? []) {
    if (!src.includes(from)) throw new Error(`${e.src}: replace target not found: ${from}`);
    src = src.split(from).join(to);
  }
  return src;
}

/** Names that must come back in Latin script, from the glossary. */
export function lockedTermsFor(locale = 'ru', root = process.cwd()): string[] {
  const g = JSON.parse(fs.readFileSync(path.join(root, `content/i18n/glossary/${locale}.json`), 'utf8')) as { keep: string[] };
  return g.keep;
}

/** Accepted Russian forms of common acronyms (glossary `equivalents`). */
export function equivalentsFor(locale = 'ru', root = process.cwd()): Record<string, string[]> {
  const g = JSON.parse(fs.readFileSync(path.join(root, `content/i18n/glossary/${locale}.json`), 'utf8')) as { equivalents?: Record<string, string[]>; notAcronyms?: string[] };
  // Ordinary English words set in capitals (CONTACT., NOT): any translation is accepted.
  return { ...Object.fromEntries((g.notAcronyms ?? []).map((w) => [w, ['']])), ...(g.equivalents ?? {}) };
}

/** X.ts → X.ru.ts, messages/en.json → messages/ru.json. */
export function outPath(src: string, locale = 'ru'): string {
  if (src === 'messages/en.json') return `messages/${locale}.json`;
  return src.replace(/\.(tsx?|json)$/, `.${locale}.$1`);
}
