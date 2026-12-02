// ============================================================================
// lib/fa/content.ts
// The shape every Persian page module exports.
//
// UI chrome (nav, footer, buttons, form labels) lives in messages/fa.json.
// Page copy lives here, in typed modules under content/fa/, because a 600-line
// marketing page is FAQ arrays and repeated section shapes — that reads as
// TypeScript and does not survive as deep JSON keys.
// ============================================================================

export type FaFaq = { q: string; a: string };

/**
 * One quotable fact about the programme this page covers. Rendered as a
 * comparison panel and emitted as schema.org PropertyValue, so an answer
 * engine asked "what does the Finland startup permit require" finds a
 * labelled value instead of having to parse prose.
 */
export type FaFact = { label: string; value: string; note?: string };

/** The real-world thing a page is about, for schema.org `about`. */
export type FaEntity = {
  name: string;
  /** The body that evaluates or grants it, e.g. Business Finland. */
  provider?: string;
  /** English country name, for areaServed. */
  country?: string;
  /** GovernmentService for a state programme (default), Service for our own. */
  type?: 'GovernmentService' | 'Service';
};

/**
 * A small comparison or reference table. Rendered between the paragraphs and
 * the bullets. Plain strings only; the first column is the row label and is
 * set in bold. Keep it to what fits on a phone — four columns at most.
 */
export type FaTable = {
  /** Short label above the table, e.g. «مقایسه‌ی دو مسیر». */
  caption?: string;
  head: string[];
  rows: string[][];
  /** One line under the table — a source note or a caveat. */
  note?: string;
};

/**
 * A checklist the reader ticks off. State lives in the reader's browser only
 * (localStorage, keyed by page path and title) — never sent anywhere, never
 * seen by us. Rendered after the bullets, before the callout.
 */
export type FaChecklist = {
  title: string;
  /** One line on when to use it. */
  intro?: string;
  items: string[];
};

/** Two to four figures a section is about, shown as tiles above the prose. */
export type FaKeyFact = { value: string; label: string };

/**
 * A picture inside a section — an infographic, a document, a map. `src` is a
 * public path (e.g. /fa/downloads/x.webp); `ratio` is width/height so the
 * frame is sized before the image loads. Alt text is real description.
 */
export type FaFigure = { src: string; alt: string; caption?: string; ratio?: number };

/**
 * A chart drawn in code from the page's own figures (components/fa/Visual.tsx).
 * Never an image file. `series` index 0 is blue, 1 is red (validated pair).
 */
export type FaVisual =
  | {
      type: 'columns';
      caption?: string;
      note?: string;
      /** Series colour index for the columns; default 1 (red). */
      series?: number;
      items: { label: string; value: number; display?: string; sub?: string; tip?: string }[];
      /** What the `sub` line under each column means. */
      subLabel?: string;
    }
  | {
      type: 'bars';
      caption?: string;
      note?: string;
      /** Legend names, by series index. */
      series?: string[];
      /** One scale for all groups (true) or each group on its own (false). */
      shared?: boolean;
      groups: { label: string; values: { value: number; display: string; series?: number; tip?: string }[] }[];
    }
  | {
      type: 'phases';
      caption?: string;
      note?: string;
      phases: { title: string; note?: string; steps: string[] }[];
    };

/** A term and its explanation — a paragraph that was really a definition list. */
export type FaTerm = { term: string; text: string };

/** An if/then written as a choice: two or three options side by side. */
export type FaChoice = {
  question?: string;
  options: { title: string; body: string; cta?: FaCta }[];
};

/** Dated or numbered milestones, drawn as a vertical timeline. */
export type FaTimeline = { caption?: string; items: { when: string; what: string }[] };

/**
 * A code-drawn visual that opens a section ("visual first"), rendered by the
 * guide visual kit (components/guide/visual). Short labels only: every fact a
 * label carries must already be in the section's prose, which folds under it.
 * Persian digits in every string; `value`/`at` numbers only size the drawing.
 */
export type FaLead =
  /** Two to four large figures. */
  | { type: 'tiles'; label?: string; tiles: { value: string; label: string; sub?: string }[] }
  /** An ordered process: a vertical rail on phones, one row on wider screens. */
  | { type: 'steps'; caption?: string; steps: { label: string; who?: string; chip?: string }[] }
  /** Household means as stacked bars; `role` 0 applicant, 1 partner, 2 each further member. */
  | {
      type: 'money';
      caption?: string;
      note?: string;
      legend: [string, string, string];
      rows: { label: string; figure: string; sub?: string; segments: { value: number; role: 0 | 1 | 2 }[] }[];
    }
  /** One icon and one line per item: conditions (check), cautions (alert) or criteria (number). */
  | { type: 'checks'; label?: string; icon?: 'check' | 'alert' | 'number'; columns?: 1 | 2 | 3; items: { label: string; note?: string }[] }
  /** The case for and against, side by side. */
  | { type: 'whyWatch'; why: { heading: string; items: string[] }; watch: { heading: string; items: string[] } }
  /** Milestones on a true year scale; `at` is the year, `year` the badge text. */
  | { type: 'years'; caption?: string; milestones: { at: number; year: string; label: string; sub?: string }[] }
  /** A programme's tracks side by side, each with its cost split drawn as a bar. */
  | {
      type: 'tracks';
      caption?: string;
      /** Names of the two bar segments: funder, applicant. */
      legend: [string, string];
      tracks: {
        name: string;
        stage: string;
        figure: string;
        figureSub?: string;
        rows: { label: string; value: string }[];
        split: { funder: number; label?: string };
        altSplit?: { funder: number; label?: string };
        note?: string;
      }[];
    }
  /** Countries side by side; `code` is a flag code from components/route/flags. */
  | {
      type: 'compare';
      caption?: string;
      heads: [string, string, string];
      rows: { code: string; country: string; plus: string; minus: string; self?: boolean }[];
    };

export type FaSection = {
  heading: string;
  /**
   * A visual that opens the section, before the lead paragraph. When set,
   * everything after the lead paragraph folds under it (still in the HTML).
   */
  lead?: FaLead;
  /**
   * Key of an interactive or page-specific visual the route passes to the
   * layout as `widgets`. It opens the section the way `lead` does and takes
   * its place; every fact it shows must also be in the section's prose.
   */
  widget?: string;
  /** Figures the section is about, above the prose. */
  keyFacts?: FaKeyFact[];
  /** Paragraphs, in order. Plain text — no HTML. */
  body: string[];
  /** Optional picture rendered after the lead paragraph. */
  figure?: FaFigure;
  /** Optional chart rendered after the lead paragraph (after the figure). */
  visual?: FaVisual;
  /** Optional table rendered after the paragraphs. */
  table?: FaTable;
  /** Optional definition rows rendered after the paragraphs. */
  terms?: FaTerm[];
  /** Optional bullet list rendered after the paragraphs (and table). */
  bullets?: string[];
  /** Optional timeline rendered after the bullets. */
  timeline?: FaTimeline;
  /** Optional choice cards rendered after the timeline. */
  choice?: FaChoice;
  /** Optional checklist rendered after the choice. */
  checklist?: FaChecklist;
  /** Optional emphasised callout rendered last — a warning, a rule of thumb. */
  callout?: string;
};

/** A programme-status notice rendered under the hero: closed, paused, or changed. */
export type FaStatus = {
  tone: 'closed' | 'paused' | 'changed';
  title: string;
  body: string;
  cta?: FaCta;
};

/**
 * A file the reader can take away — a report, a blueprint, an infographic.
 * `file` is a basename under public/fa/downloads/, so the content module
 * never hard-codes the directory and a moved folder is a one-line change.
 */
export type FaDownload = {
  title: string;
  /** What the reader gets and why it is worth their time. Plain text. */
  description: string;
  /** Basename inside public/fa/downloads/, extension included. */
  file: string;
  /** Drives the icon and the label; nothing else branches on it. */
  kind: 'pdf' | 'image' | 'docx';
  /** Pages, size, language — short chips, in Persian digits. */
  meta: string[];
};

export type FaCta = {
  label: string;
  /** Locale-agnostic internal path (must be in FA_PATHS) or an absolute URL. */
  href: string;
};

export type FaPage = {
  /** Locale-agnostic path, must be a member of FA_PATHS. */
  path: string;
  /** <title>, brandless — buildMetadata appends the brand. */
  title: string;
  description: string;
  /** The Persian queries this page is written for. Documentation, not output. */
  keywords: string[];
  hero: { eyebrow: string; headline: string; sub: string; cta: FaCta };
  /** Optional programme-status notice, shown directly under the hero. */
  status?: FaStatus;
  /** ISO date of the last substantive review, shown as Jalali and emitted as dateModified. */
  updated: string;
  sections: FaSection[];
  /** All FAQs on the page, flat — this is what FAQPage JSON-LD is built from. */
  faqs: FaFaq[];
  /**
   * Optional grouping for rendering only. When present, the layout renders
   * these groups instead of the flat list; `faqs` must still contain every
   * question so the structured data stays complete.
   */
  faqGroups?: { heading: string; faqs: FaFaq[] }[];
  closing: FaCta[];
  /** YouTube ids from content/fa/videos.ts to show as a rail after the FAQ. */
  videos?: string[];
  /** Take-away files, rendered as a download rail after the FAQ. */
  downloads?: FaDownload[];
  /** One line above the download rail; the layout has a generic default. */
  downloadsIntro?: string;
  /** Key of public/fa/img/<key>.webp used in the hero and as the OG image. */
  image?: string;
  /** Alt text for the hero image. Empty alt carries no SEO value and no meaning. */
  imageAlt?: string;
  /**
   * Further photographs, interleaved between sections so a long guide is not
   * a wall of text and never repeats the same picture. Alt text is real
   * description, not decoration — these are indexable.
   */
  gallery?: { src: string; alt: string; caption?: string }[];
  /** Quotable programme facts — shown as a panel, emitted as PropertyValue. */
  facts?: FaFact[];
  /** The programme this page is about, for schema.org `about`. */
  entity?: FaEntity;
  /**
   * The official pages every figure on this page was checked against, as of
   * `updated`. Rendered as a source list and emitted as schema.org
   * `citation`, so a reader and an answer engine can both verify the numbers.
   */
  sources?: FaSource[];
};

/** One official page a guide's figures come from. */
export type FaSource = { label: string; url: string };

/** Breadcrumb structured data for a Persian page under the site root. */
export function breadcrumbJsonLd(siteUrl: string, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${siteUrl}/fa${t.path}`,
    })),
  };
}

/** Persian FAQPage structured data — the AEO/GEO surface for this page. */
export function faqJsonLd(faqs: FaFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'fa-IR',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

import { SITE_URL, SITE_NAME, ASHAVID, WEBSITE_ID } from '@/lib/seo';

/** Absolute URL of a page's brand image, for OG and structured data. */
export function faImageUrl(image?: string): string | null {
  return image ? `${SITE_URL}/fa/img/${image}.webp` : null;
}

/**
 * The buildMetadata input for a Persian page. Centralised so every page gets
 * its own OG image — before this, all thirteen shared one generic card.
 */
export function faMeta(page: FaPage, locale: string) {
  return {
    locale,
    path: page.path,
    title: page.title,
    description: page.description,
    modifiedTime: page.updated,
    image: faImageUrl(page.image),
  };
}

/** The Persian service itself: what this business sells, as an entity. */
export function faServiceJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/fa#service`,
    name: 'منتورشیپ استارتاپ ویزا — Startup Visa Roads',
    alternateName: SITE_NAME,
    url: `${SITE_URL}/fa`,
    inLanguage: 'fa-IR',
    description:
      'برنامه‌ی منتورشیپ برای تیم‌های استارتاپی که از مسیر استارتاپ ویزا یا برنامه‌های مهاجرت کارآفرینی مهاجرت می‌کنند: انتخاب مسیر، بیزینس‌پلن، مدل مالی، پیچ‌دک و تمرین مصاحبه. خدمات حقوقی مهاجرت ارائه نمی‌شود.',
    serviceType: 'Startup visa and entrepreneur immigration mentorship',
    provider: { '@type': 'Organization', name: ASHAVID.name, url: ASHAVID.url },
    areaServed: { '@type': 'Country', name: 'Iran' },
    availableLanguage: [{ '@type': 'Language', name: 'Persian', alternateName: 'fa' }],
    knowsAbout: [
      'Startup visa',
      'Finland Startup Permit',
      'Start-up Denmark',
      'Estonia Startup Visa',
      'New Brunswick Business Immigration Stream',
      'Nova Scotia Nominee Program Entrepreneur stream',
      'Canada Start-up Visa',
      'EB-2 National Interest Waiver',
      'Business plan',
      'Financial model',
      'Pitch deck',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'مسیرهایی که برایشان آماده می‌کنیم',
      itemListElement: [
        { path: '/europe/finland', name: 'آماده‌سازی برای ویزای استارتاپ فنلاند' },
        { path: '/europe/denmark', name: 'آماده‌سازی برای Start-up Denmark' },
        { path: '/europe/estonia', name: 'آماده‌سازی برای ویزای استارتاپ استونی' },
        { path: '/pnp/new-brunswick', name: 'آماده‌سازی برای مسیر کارآفرینی نیوبرانزویک' },
        { path: '/pnp/nova-scotia', name: 'آماده‌سازی برای مسیر کارآفرینی نوااسکوشیا' },
        { path: '/usa-eb2-niw', name: 'آماده‌سازی پرونده‌ی EB-2 NIW آمریکا' },
      ].map((o) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: o.name, url: `${SITE_URL}/fa${o.path}` },
      })),
    },
  };
}

/** The routes as an ordered list — helps both rich results and extraction. */
export function faRoutesJsonLd(routes: { name: string; path: string; description: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'مسیرهای استارتاپ ویزا و مهاجرت کارآفرینی',
    inLanguage: 'fa-IR',
    itemListElement: routes.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: r.name,
      description: r.description,
      url: `${SITE_URL}/fa${r.path}`,
    })),
  };
}

/**
 * WebPage + the programme it is about, with the key facts as PropertyValue.
 * This is the page-level entity record an answer engine reads.
 */
export function faWebPageJsonLd(page: FaPage) {
  const url = `${SITE_URL}/fa${page.path}`;
  const img = faImageUrl(page.image);
  const about = page.entity && {
    '@type': page.entity.type ?? 'GovernmentService',
    name: page.entity.name,
    serviceType: page.entity.type === 'Service' ? 'Startup visa mentorship' : 'Immigration programme',
    ...(page.entity.provider ? { provider: { '@type': 'GovernmentOrganization', name: page.entity.provider } } : {}),
    ...(page.entity.country ? { areaServed: { '@type': 'Country', name: page.entity.country } } : {}),
    ...(page.facts && page.facts.length
      ? {
          additionalProperty: page.facts.map((f) => ({
            '@type': 'PropertyValue',
            name: f.label,
            value: f.value,
            ...(f.note ? { description: f.note } : {}),
          })),
        }
      : {}),
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'fa-IR',
    dateModified: page.updated,
    ...(page.sources?.length
      ? { citation: page.sources.map((s) => ({ '@type': 'WebPage', name: s.label, url: s.url })) }
      : {}),
    isPartOf: { '@id': WEBSITE_ID },
    ...(img ? { primaryImageOfPage: { '@type': 'ImageObject', url: img } } : {}),
    ...(img || page.gallery?.length
      ? {
          image: [
            ...(img ? [img] : []),
            ...(page.gallery ?? []).map((g) => `${SITE_URL}/fa/img/${g.src}.webp`),
          ],
        }
      : {}),
    ...(about ? { about } : {}),
    provider: { '@type': 'ProfessionalService', '@id': `${SITE_URL}/fa#service` },
  };
}
