// ============================================================================
// Central SEO / AEO / GEO configuration & helpers
// One source of truth for canonical URLs, hreflang alternates, Open Graph,
// Twitter cards and JSON-LD structured data used across the whole site.
// ============================================================================

import type { Metadata } from 'next';
import { FA_PAIRED, faTwinOf, isFaPath, type FaPath } from '@/lib/fa/paths';
import { FOUNDER, MAIN_CONTACT, REVIEWER, REVIEW_LAG_DAYS } from '@/content/contact';
import { REVIEWER_SLUG, authorPath } from '@/content/fa/authors';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { DEFAULT_SITE_LOCALE, SITE_LOCALES, SITE_LOCALE_PATTERN, localeMeta } from '@/lib/i18n/locales';
import { newLocalesIndexedFor } from '@/lib/i18n/paths';

// Resolution order:
//  1. SITE_URL              — server runtime env (override dynamic routes on
//                             Cloud Run without rebuilding: sitemap, article canonicals)
//  2. NEXT_PUBLIC_SITE_URL  — baked at build (used by statically generated pages)
//  3. brand default
// All consumers of SITE_URL are server-side, so the runtime value is honoured.
export const SITE_URL = (
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://visaroads.com'
).replace(/\/$/, '');
export const SITE_NAME = 'VisaRoads';
export const TWITTER_HANDLE = '@ashavidgroup';

// VisaRoads is a product of Ashavid Inc. — these are the official company
// profiles (used for sameAs / knowledge-graph entity linking).
export const ASHAVID = {
  name: 'Ashavid',
  url: 'https://www.ashavid.ca',
  sameAs: [
    'https://www.linkedin.com/company/ashavid/',
    'https://www.instagram.com/ashavidgroup/',
    'https://www.youtube.com/@ashavidgroup',
    'https://x.com/ashavidgroup',
    'https://www.facebook.com/ashavid',
    'https://www.tiktok.com/@ashavidgroup',
  ],
};

/**
 * VisaRoads' own profiles. LinkedIn is the brand's own company page; video
 * lives on the Ashavid channel, which the founder chose to keep as the
 * brand's channel too (13 Oct 2026).
 */
export const VISAROADS_SAME_AS = [
  'https://www.linkedin.com/company/visaroads/',
  'https://www.youtube.com/@ashavidgroup',
];

export const LOCALES = SITE_LOCALES;
/**
 * The locales with articles, the blog and the autopilot: English and Persian.
 * Russian (served since 31 Dec 2026) has wave-1 pages only, no articles.
 */
export type Locale = 'en' | 'fa';
export const DEFAULT_LOCALE: Locale = DEFAULT_SITE_LOCALE as Locale;

export function ogLocale(locale: string): string {
  return localeMeta(locale).ogLocale;
}

export function schemaLanguage(locale: string): string {
  return localeMeta(locale).schemaLanguage;
}

// Dynamically generated branded image (app/[locale]/opengraph-image.tsx).
// Always resolves to a real PNG, so it is safe to reference in OG tags & JSON-LD.
export function defaultOgImage(locale: string): string {
  return `${SITE_URL}/${locale === 'fa' ? 'fa' : DEFAULT_LOCALE}/opengraph-image`;
}

export const DEFAULT_OG_IMAGE = defaultOgImage(DEFAULT_LOCALE);
export const LOGO_URL = `${SITE_URL}/img/VisaRoads-Logo13.png`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const FOUNDER_ID = `${SITE_URL}/#founder`;
export const REVIEWER_ID = `${SITE_URL}/#reviewer`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_ID = `${SITE_URL}/#logo`;

export function stripHtml(value: string): string {
  return value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Google shows roughly this many characters of a meta description. */
export const DESCRIPTION_MAX = 160;

/**
 * Shortens a description to whole words within `max` characters, ending in an
 * ellipsis when it had to cut. A plain slice(0, 200) ended blog descriptions
 * mid-word ("...the fall intake and how to prepa"), and that is the text
 * og:description and Article.description hand to AI engines to quote.
 */
export function clampDescription(value: string, max = DESCRIPTION_MAX): string {
  const text = stripHtml(value);
  if ([...text].length <= max) return text;
  const cut = [...text].slice(0, max - 1).join('');
  const lastSpace = cut.lastIndexOf(' ');
  const head = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${head.replace(/[\s,;:.\-–—،؛]+$/u, '')}…`;
}

export function isDataImageUrl(value: string | null | undefined): boolean {
  return typeof value === 'string' && /^data:image\//i.test(value.trim());
}

export function normalizeSeoImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const image = value.trim();
  if (!image || isDataImageUrl(image) || image.startsWith('//')) return null;
  if (image.startsWith('/')) return `${SITE_URL}${image}`;

  try {
    const url = new URL(image);
    const site = new URL(SITE_URL);
    return url.origin === site.origin || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

const LOCALE_PREFIX = new RegExp(`^/(${SITE_LOCALE_PATTERN})(?=/|$)`);

/** Strip the leading locale segment and return a clean path beginning with `/`. */
function normalizePath(path: string): string {
  if (!path || path === '/') return '';
  let p = path.startsWith('/') ? path : `/${path}`;
  p = p.replace(LOCALE_PREFIX, '');
  return p === '/' ? '' : p;
}

/**
 * Build canonical + hreflang alternates.
 *
 * `/fa` is not a mirror of `/en`, so an alternate is emitted only when the
 * page genuinely exists in that locale. Advertising a twin that 301s (or
 * 404s) is worse than advertising nothing.
 */
export function selfLocalizedAlternates(path: string, locale: string): Metadata['alternates'] {
  const clean = normalizePath(path);
  const url = `${SITE_URL}/${locale}${clean}`;
  return { canonical: url, languages: { [locale]: url, 'x-default': url } };
}

export function localizedArchiveAlternates(path: string, locale: string, availableLocales: string[]): Metadata['alternates'] {
  const clean = normalizePath(path);
  const canonical = `${SITE_URL}/${locale}${clean}`;
  const locales = Array.from(new Set(availableLocales.filter((item) => LOCALES.includes(item as Locale))));
  const languages: Record<string, string> = Object.fromEntries(
    locales.map((item) => [item, `${SITE_URL}/${item}${clean}`]),
  );
  languages['x-default'] = languages.en ?? languages.fa ?? canonical;
  return { canonical, languages };
}

export function buildAlternates(path: string, locale: string): Metadata['alternates'] {
  const clean = normalizePath(path);
  const isFa = locale === 'fa';

  // faTwinOf leaves out a v2-only Persian twin while the v2 switch is off.
  const faPath = isFa ? (isFaPath(clean) ? clean : null) : faTwinOf(clean);
  const enPath = isFa ? (FA_PAIRED[clean as FaPath] ?? null) : clean;

  const canonical = `${SITE_URL}/${locale}${clean}`;
  const languages: Record<string, string> = {};
  if (enPath !== null) languages.en = `${SITE_URL}/en${enPath}`;
  if (faPath !== null) languages.fa = `${SITE_URL}/fa${faPath}`;
  // A launched new locale (ar, ru, fr) joins only where its page is reviewed
  // and indexable, at the English path (English slugs everywhere). None has
  // launched, so this adds nothing today.
  if (enPath !== null) {
    for (const l of newLocalesIndexedFor(enPath)) languages[localeMeta(l).hreflang] = `${SITE_URL}/${l}${enPath}`;
  }
  if (!languages.en && !languages.fa) languages[locale] = canonical;
  languages['x-default'] = languages.en ?? languages.fa ?? canonical;

  return { canonical, languages };
}

interface PageMetaInput {
  title: string;
  description: string;
  /** Locale-agnostic path, e.g. "/blog/foo" or "/" */
  path: string;
  locale: string;
  image?: string | null;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  noindex?: boolean;
  nofollow?: boolean;
}

/** Past this, Google truncates the title in results. */
export const TITLE_MAX = 60;

/**
 * Appends the brand when it fits. A long title keeps its own words instead:
 * "Italia Startup Visa: Thirty Days, And A Cap Nobody Mentions | Startup Visa
 * Roads" was cut off before the brand anyway, and took the hook with it.
 */
export function brandedTitle(title: string): string {
  const branded = `${title} | ${SITE_NAME}`;
  return branded.length <= TITLE_MAX ? branded : title;
}

/** Build a complete, SEO-rich Metadata object for a page. */
export function buildMetadata(input: PageMetaInput): Metadata {
  const { title, description, path, locale, image, type = 'website', publishedTime, modifiedTime, tags, noindex, nofollow = noindex } = input;
  const clean = normalizePath(path);
  const url = `${SITE_URL}/${locale}${clean}`;
  const cleanDescription = stripHtml(description);
  const ogImage = normalizeSeoImageUrl(image) ?? defaultOgImage(locale);

  return {
    // Absolute title so the layout's "%s | SITE_NAME" template isn't applied
    // twice. Callers pass a brandless title; we append the brand once here.
    title: { absolute: brandedTitle(title) },
    description: cleanDescription,
    alternates: buildAlternates(path, locale),
    robots: noindex
      ? { index: false, follow: !nofollow }
      : { index: true, follow: !nofollow, googleBot: { index: true, follow: !nofollow, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: {
      type,
      url,
      title,
      description: cleanDescription,
      siteName: SITE_NAME,
      locale: ogLocale(locale),
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      ...(type === 'article' && tags ? { tags } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: cleanDescription,
      images: [ogImage],
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
    },
  };
}

// ----------------------------------------------------------------------------
// JSON-LD structured data builders (AEO / GEO — helps Google, Perplexity,
// ChatGPT Search, Gemini parse the page reliably).
// ----------------------------------------------------------------------------

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    // The brand was Startup Visa Roads until Oct 2026 (startupvisaroads.com
    // now 301s here); all three spellings are this entity.
    alternateName: ['Startup Visa Roads', 'Visa Roads'],
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': LOGO_ID,
      url: LOGO_URL,
      contentUrl: LOGO_URL,
      width: 2000,
      height: 2000,
    },
    description: 'Mentorship and startup readiness for Startup Visa and global migration programs.',
    // The brand's own profiles. Ashavid's full set describes the parent
    // company and stays under parentOrganization below.
    sameAs: VISAROADS_SAME_AS,
    founder: { '@id': FOUNDER_ID },
    knowsAbout: ['Startup visa', 'Entrepreneur immigration', 'Provincial Nominee Program', 'Start-up Denmark', 'Netherlands startup visa', 'Finland startup permit'],
    email: MAIN_CONTACT.email,
    telephone: MAIN_CONTACT.phoneE164,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        telephone: MAIN_CONTACT.phoneE164,
        email: MAIN_CONTACT.email,
        availableLanguage: ['English', 'Persian'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'partnerships',
        email: MAIN_CONTACT.b2bEmail,
        availableLanguage: ['English', 'Persian'],
      },
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Newmarket',
      addressRegion: 'ON',
      addressCountry: 'CA',
    },
    parentOrganization: {
      '@type': 'Organization',
      name: ASHAVID.name,
      url: ASHAVID.url,
      sameAs: ASHAVID.sameAs,
    },
  };
}

/** The founder, as a Person the Organization and the site's videos point to. */
export function founderJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: FOUNDER.name,
    alternateName: FOUNDER.shortName,
    jobTitle: FOUNDER.jobTitle,
    worksFor: { '@id': ORGANIZATION_ID },
    url: `${SITE_URL}/en/about`,
    sameAs: [FOUNDER.linkedin, FOUNDER.youtube, FOUNDER.instagram, FOUNDER.telegram],
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: LOCALES.map(schemaLanguage),
    publisher: { '@id': ORGANIZATION_ID },
  };
}

interface WebPageJsonLdInput {
  title: string;
  description: string;
  url: string;
  locale: string;
}

export function webPageJsonLd(page: WebPageJsonLdInput, type: 'WebPage' | 'CollectionPage' = 'WebPage') {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${page.url}#webpage`,
    url: page.url,
    name: page.title,
    description: page.description,
    inLanguage: schemaLanguage(page.locale),
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
  };
}

export function collectionPageJsonLd(page: WebPageJsonLdInput) {
  return webPageJsonLd(page, 'CollectionPage');
}

export function blogJsonLd(page: WebPageJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${page.url}#blog`,
    url: page.url,
    name: page.title,
    description: page.description,
    inLanguage: schemaLanguage(page.locale),
    isPartOf: { '@id': `${page.url}#webpage` },
    publisher: { '@id': ORGANIZATION_ID },
  };
}

interface ArticleJsonLdInput {
  title: string;
  description: string;
  url: string;
  image?: string | null;
  datePublished: string | Date;
  dateModified: string | Date;
  locale: string;
  section?: string;
  tags?: string[];
  /** A named writer with a profile page; omitted → the Organization. */
  author?: ArticleAuthor | null;
}

export function articleJsonLd(a: ArticleJsonLdInput) {
  const image = normalizeSeoImageUrl(a.image);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${a.url}#article`,
    headline: a.title,
    description: stripHtml(a.description),
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${a.url}#webpage` },
    url: a.url,
    ...(image ? { image: [image] } : {}),
    datePublished: new Date(a.datePublished).toISOString(),
    dateModified: new Date(a.dateModified).toISOString(),
    inLanguage: schemaLanguage(a.locale),
    ...(a.section ? { articleSection: a.section } : {}),
    ...(a.tags && a.tags.length ? { keywords: a.tags.join(', ') } : {}),
    author: articleAuthorJsonLd(a.author),
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** A named writer with a profile page on the site. */
export type ArticleAuthor = { name: string; url: string };

/**
 * `author` for Article / BlogPosting JSON-LD. A Person only when the writer
 * has a profile page; otherwise the Organization itself, named exactly as the
 * Organization node so Google reads one entity. Today no article or case has
 * a named writer (the one profile, /fa/blog/author/roya-jahanbin, is the
 * reviewer, carried as reviewedBy), so callers pass nothing.
 */
export function articleAuthorJsonLd(author?: ArticleAuthor | null) {
  if (author) return { '@type': 'Person', name: author.name, url: author.url };
  return { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL };
}

/** The visible byline when there is no named writer; matches articleAuthorJsonLd(). */
export const EDITORIAL_BYLINE: Record<'en' | 'fa', string> = {
  en: `${SITE_NAME} editorial team`,
  fa: `تیم تحریریه ${SITE_NAME}`,
};

export function editorialByline(locale: string): string {
  return EDITORIAL_BYLINE[locale === 'fa' ? 'fa' : 'en'];
}

/**
 * True once an article is old enough to have had its post-publication review
 * (REVIEW_LAG_DAYS). A newer article does not claim a review it has not had.
 */
export function isReviewed(publishedAt: string | Date, now: Date = new Date()): boolean {
  return now.getTime() - new Date(publishedAt).getTime() >= REVIEW_LAG_DAYS * 86_400_000;
}

/** The article's WebPage node, carrying the reviewer. Pairs with articleJsonLd's mainEntityOfPage. */
export function reviewedPageJsonLd(url: string, locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    inLanguage: schemaLanguage(locale),
    isPartOf: { '@id': WEBSITE_ID },
    reviewedBy: {
      '@type': 'Person',
      '@id': REVIEWER_ID,
      name: locale === 'fa' ? REVIEWER.nameFa : REVIEWER.name,
      jobTitle: locale === 'fa' ? REVIEWER.roleFa : REVIEWER.role,
      description: locale === 'fa' ? REVIEWER.bioFa : REVIEWER.bio,
      // The profile page (template 15) is Persian and v2 only.
      ...(locale === 'fa' && isSiteV2() ? { url: `${SITE_URL}/fa${authorPath(REVIEWER_SLUG)}` } : {}),
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[], locale: string) {
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: schemaLanguage(locale),
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}
