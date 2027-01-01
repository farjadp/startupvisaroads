// ============================================================================
// lib/silk-road/site-v2.ts
// The website v2 (C04 Silk Road) switches, one per locale.
//   · Persian: NEXT_PUBLIC_SITE_V2 === "1" (live since 15 Dec 2026).
//   · Any other locale: listed in NEXT_PUBLIC_SITE_V2_LOCALES, comma-separated
//     (e.g. "en"), gets the v2 shell (siteV2ShellFor); its pages move one
//     template at a time. Empty or unset: that locale keeps the current design.
// Each language can be switched on, and rolled back, on its own
// (docs/i18n/multilingual-plan.md). isSiteV2() stays the Persian switch: its
// callers ask about the Persian site. See .env.example.
// ============================================================================

type Env = Record<string, string | undefined>;

/** Is the v2 switch on at all? */
export function isSiteV2(env: Env = process.env): boolean {
  return env.NEXT_PUBLIC_SITE_V2 === '1';
}

/** The non-Persian locales switched to v2 by NEXT_PUBLIC_SITE_V2_LOCALES. */
export function siteV2Locales(env: Env = process.env): string[] {
  // Read through the literal process.env.NEXT_PUBLIC_SITE_V2_LOCALES so
  // next build inlines it into server and client code alike: the build is the
  // one source of truth (Dockerfile ARG). A lookup on the env object would be
  // read again at request time on Cloud Run, where the runner image does not
  // carry it, and pages rendered per request would fall back to v1 while
  // prerendered ones showed v2 (the /fa/book-meeting 404 of 15 Dec 2026).
  const raw = env === process.env ? process.env.NEXT_PUBLIC_SITE_V2_LOCALES : env.NEXT_PUBLIC_SITE_V2_LOCALES;
  return (raw ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item && item !== 'fa');
}

/**
 * Does this locale get the v2 shell (header, gold band, footer)? Persian on
 * its switch; another locale when NEXT_PUBLIC_SITE_V2_LOCALES lists it. Only
 * the (public) layout asks this: the pages keep their own design until their
 * v2 template exists in that language.
 */
export function siteV2ShellFor(locale: string, env: Env = process.env): boolean {
  if (locale === 'fa') return isSiteV2(env);
  return siteV2Locales(env).includes(locale);
}

/**
 * Does this locale get the v2 page templates? Persian only: the templates
 * carry Persian copy. An English template is switched on by its own check
 * when it is built, not here, so listing "en" never puts Persian on /en.
 */
export function siteV2For(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}

/** The v2 page templates, by spec (design/silk-road/specs/). */
export type SrTemplate =
  | 'guide'
  | 'home'
  // Company pages
  | 'about'
  | 'team'
  | 'partners'
  | 'app'
  | 'contact'
  | 'mentorship'
  | 'services'
  // Conversion pages
  | 'pricing'
  | 'bookMeeting'
  | 'whichPath'
  | 'destinations'
  // Tools and hubs
  | 'tools'
  | 'pnpHub'
  // Editorial
  | 'blog'
  | 'cases'
  // Hand-built English route pages (/country/*, /startup-visa-canada/*):
  // their own body and words, in the Silk palette and type (SrBespokeFrame)
  | 'country';

/**
 * Templates that have an English build that passed design QA and SEO parity.
 * A template is added here, in code, only after both gates; until then the
 * English page keeps its current body inside the v2 shell.
 */
export const EN_V2_TEMPLATES: ReadonlySet<SrTemplate> = new Set<SrTemplate>(['guide', 'home', 'about', 'team', 'partners', 'app', 'contact', 'mentorship', 'services', 'pricing', 'whichPath', 'tools', 'pnpHub', 'blog', 'cases', 'country', 'bookMeeting']);

const NO_TEMPLATES: ReadonlySet<SrTemplate> = new Set<SrTemplate>();

/**
 * The v2 templates built in each new locale (ar, ru, fr), added one by one
 * after both gates, like EN_V2_TEMPLATES. A locale's shell also needs it in
 * NEXT_PUBLIC_SITE_V2_LOCALES, so each language switches on and rolls back
 * alone. Empty today: none has launched.
 */
export const V2_TEMPLATES_BY_LOCALE: Readonly<Record<string, ReadonlySet<SrTemplate>>> = {
  ar: NO_TEMPLATES,
  // Russian wave 1 (31 Dec 2026): the English v2 templates with Russian copy.
  ru: new Set<SrTemplate>(['guide', 'home', 'about', 'contact', 'mentorship', 'services', 'pricing', 'bookMeeting', 'destinations']),
  fr: NO_TEMPLATES,
};

/**
 * Does this page render its v2 template in this locale? Persian: the Persian
 * switch. Another locale: its shell is on and the template is in its list.
 */
export function siteV2TemplateFor(
  locale: string,
  template: SrTemplate,
  env: Env = process.env,
  enTemplates: ReadonlySet<SrTemplate> = EN_V2_TEMPLATES,
): boolean {
  if (locale === 'fa') return isSiteV2(env);
  const templates = locale === 'en' ? enTemplates : (V2_TEMPLATES_BY_LOCALE[locale] ?? NO_TEMPLATES);
  return siteV2ShellFor(locale, env) && templates.has(template);
}

/**
 * /destinations: Persian (template 01) only with the switch on; English (the
 * route comparison, 17 Dec 2026) always, so /destinations → /en/destinations
 * never lands on a 404 again. Other locales 404.
 */
export function destinationsAvailable(locale: string, env: Env = process.env): boolean {
  if (locale === 'en') return true;
  if (locale === 'ru') return siteV2TemplateFor('ru', 'destinations', env);
  return locale === 'fa' && isSiteV2(env);
}

/** /fa/services (template 05) exists only in Persian, only with the switch on; /en/services is the English page. */
export function faServicesAvailable(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}

/** /fa/book-meeting (template 08) exists only with the switch on; off, the middleware 301s it to /en/book-meeting as production does (FA_V2_OFF_TO_EN). /en/book-meeting has its own switch: siteV2TemplateFor('en', 'bookMeeting'). */
export function bookMeetingAvailable(locale: string, env: Env = process.env): boolean {
  return locale === 'fa' && isSiteV2(env);
}
