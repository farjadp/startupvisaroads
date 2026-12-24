// ============================================================================
// lib/autopilot/article-repair.ts
// Repairs for article bodies, applied twice:
//   · at render time (components/silk-road/journal/articleRoute.tsx), on the
//     sanitised HTML of articles already stored — the database is never
//     edited;
//   · in the autopilot (writer.ts, source-writer.ts), on every new body
//     before it is saved, so the same slips do not reach the database again.
// What it fixes (live audit, 24 Dec 2026):
//   1. the English "Key note:" callout label in Persian articles;
//   2. links with no visible text (<a href=…><sup></sup></a>, left when the
//      model wrapped a [Sn] marker in a link) — dropped when a [n] citation
//      link follows, else labelled with the source's domain;
//   3. raw Markdown in the text (**bold**, [text](url)) and loose text at the
//      top level that has blank lines but no <p>;
//   4. internal links that redirect or are gone (410);
//   5. dead official source URLs → their current official page;
//   6. brand slips: "Startup Visa Roads", «ویزا رودز», "Ashavid, based in Toronto".
// Safety: every piece of article text inserted into the tree is HTML-escaped
// here, and Markdown links are only made for URLs that pass the sanitiser's
// scheme allowlist (isSafeUrl). The render path also re-sanitises the result.
// Tests: lib/autopilot/__tests__/article-repair.test.ts.
// ============================================================================
import * as cheerio from 'cheerio';
import type { AnyNode, Element } from 'domhandler';
import { isSafeUrl } from '@/lib/sanitize';

type Locale = 'fa' | 'en' | string;
type Cheerio$ = cheerio.CheerioAPI;

export const KEY_NOTE_FA = 'نکته‌ی کلیدی:';

/** Internal paths that redirect on the live site (checked with curl, 24 Dec 2026) → their final page. */
export const INTERNAL_REWRITES: Readonly<Record<string, string>> = {
  '/en/canada-startup-visa': '/en/startup-visa-canada', // 404 → the real Canada SUV page
  '/en/europe/finland': '/en/country/finland',
  '/en/europe/denmark': '/en/country/denmark',
  '/en/europe/italy': '/en/country/italy',
  '/en/uae/golden-visa': '/en/country/uae',
  '/en/webinar': '/fa/webinar', // the meetups are Persian-only
  '/fa/pnp/newfoundland': '/en/pnp/newfoundland',
  '/fa/blog/startup-visa-settlement-funds-proof-from-iranian-account': '/fa/europe/finland',
  '/fa/blog/startup-visa-settlement-funds-proof-iranian-bank-account': '/fa/europe/finland',
  '/en/blog/comprehensive-guide-to-facilitators-for-startups-in-the-netherlands': '/en/europe/netherlands',
  '/en/blog/comprehensive-guide-to-visa-types-for-the-netherlands-what-you-need-to-know': '/en/europe/netherlands',
  '/en/blog/navigating-the-dutch-startup-visa-a-comprehensive-guide-for-entrepreneurs': '/en/europe/netherlands',
  '/en/blog/a-comprehensive-guide-to-establishing-a-startup-in-the-netherlands': '/en/europe/netherlands',
  '/en/blog/mastering-canadas-express-entry-category-based-selection-evolution-2024-2025': '/en/tools/express-entry',
  '/en/blog/comprehensive-guide-to-turkeys-startup-visa-and-tech-ecosystem': '/en/country/turkey',
  '/en/blog/navigating-the-turkiye-tech-visa-detailed-process-and-bottlenecks': '/en/country/turkey',
  '/en/blog/comprehensive-guide-to-finlands-startup-visa-a-pathway-for-innovators': '/en/country/finland',
  '/en/blog/understanding-the-denmark-startup-visa-a-comprehensive-guide': '/en/country/denmark',
};

/** Internal pages answered with 410 Gone: a link to them is unwrapped to its text. */
export const GONE_PATHS: ReadonlySet<string> = new Set([
  '/en/blog/the-ultimate-guide-to-renting-a-meeting-room-in-the-netherlands',
  '/en/blog/finding-the-perfect-co-working-space-in-the-netherlands',
]);

/**
 * Dead (404) official source URLs → the current official page with the same
 * information, each verified 200 on 24 Dec 2026 (curl -L, or WebFetch where
 * the site blocks curl). Keys are compared without a trailing slash.
 */
export const DEAD_SOURCE_REWRITES: Readonly<Record<string, string>> = {
  'https://steinbachedc.com/wp-content/uploads/2026/11/RCIP-Designated-Employers.pdf': 'https://southeastmanitoba.com/rcip/',
  'https://www.canada.ca/en/immigration-refugees-citizenship/news/2024/04/start-up-visa-and-self-employed-persons-programs-temporarily-paused-to-focus-on-backlog.html':
    'https://www.canada.ca/en/immigration-refugees-citizenship/news/2024/04/changes-to-the-start-up-visa-and-self-employed-persons-programs-to-help-reduce-backlogs-and-improve-processing-times.html',
  'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa/documents.html':
    'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa/apply.html',
  'https://www.studyinfinland.fi/tuition-fees-and-scholarships': 'https://www.studyinfinland.fi/funding-your-studies/fees-and-cost-living',
  'https://www.studyinfinland.fi/living-in-finland/working-during-studies': 'https://www.studyinfinland.fi/funding-your-studies/fees-and-cost-living',
  'https://www.studyinfinland.fi/living-in-finland/after-graduation': 'https://www.studyinfinland.fi/life-in-finland/opportunities-after-graduation',
  'https://ind.nl/en/Pages/salary-requirements-highly-skilled-migrants.aspx': 'https://ind.nl/en/required-amounts-income-requirements',
  'https://www.ontario.ca/page/apply-ohip': 'https://www.ontario.ca/page/apply-ohip-and-get-health-card',
  'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500/genuine-student-requirements':
    'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500/genuine-student-requirement',
  'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500/english-language-requirements':
    'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
  'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500/evidence-of-financial-capacity':
    'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
  'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500/working-while-studying':
    'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
  // Business Finland moved its Startup Permit pages to its own startupinfinland.com
  // (businessfinland.fi's own startup-permit path redirects there).
  'https://www.businessfinland.fi/en/for-finnish-customers/services/startup-ecosystem/startup-permit': 'https://www.startupinfinland.com/applying',
  'https://www.businessfinland.fi/en/for-finnish-customers/services/startup/entrepreneur/startup-permit': 'https://www.startupinfinland.com/applying',
  'https://www.businessfinland.fi/en/do-business-with-finland/startup-visa': 'https://www.startupinfinland.com/applying',
  'https://www.businessfinland.fi/en/for-finnish-customers/services/startup-entrepreneur/startup-permit': 'https://www.startupinfinland.com/applying',
  'https://ind.nl/en/business/innovative-entrepreneur/startup-entrepreneur': 'https://ind.nl/en/residence-permits/work/start-up',
  'https://startupestonia.ee/visa': 'https://startupestonia.ee/startup-visa/',
};

const OWN_ORIGIN = /^https?:\/\/(?:www\.)?visaroads\.com(?=\/|$)/i;

/** Text replacements for brand slips, applied to text nodes only (never to URLs). Order matters. */
export const BRAND_FIXES: ReadonlyArray<[RegExp, string]> = [
  // English
  [/\b(?:a\s+)?product of Ashavid(?! Inc\.),?\s+based in Toronto(?:,\s*Ontario)?/g, 'owned by Ashavid Inc., based in Ontario'],
  [/\bAshavid(?! Inc\.),\s+based in Toronto(?:,\s*Ontario)?/g, 'Ashavid Inc., based in Ontario'],
  [/\bbased in Toronto(?:,\s*Ontario)?/g, 'based in Ontario'],
  [/\bStartup[\s-]+Visa[\s-]?Roads\b/gi, 'VisaRoads'],
  [/\bVisa Roads\b/g, 'VisaRoads'],
  // Persian
  [/[آا]شاو[ـ]*ی[ـ]*د/g, 'Ashavid'],
  [/\bAshavid\b(?! Inc\.)/g, 'Ashavid Inc.'],
  [/محصول\s+Ashavid Inc\./g, 'از شرکت‌های Ashavid Inc.'],
  [/(?:مستقر|واقع|مقیم)\s+در\s+تورنتو(?:،?\s*انتاریو)?/g, 'مستقر در انتاریو'],
  [/(Ashavid Inc\.\s*[،,]?\s*(?:در\s+)?)تورنتو(?:،?\s*انتاریو)?/g, '$1انتاریو'],
  [/دفتر\s+تورنتو/g, 'دفتری در انتاریو'],
  [/استارت(?:[‌\s]?آپ|اپ)[‌\s]+ویزا[‌\s]*رودز/g, 'VisaRoads'],
  [/ویزا[‌\s]?رودز/g, 'VisaRoads'],
];

/** Text inside these is never rewritten (textNodes does not descend into them). */
const SKIP_TEXT_IN = new Set(['script', 'style', 'code', 'pre', 'svg', 'textarea', 'title']);
const INLINE_TAGS = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'em', 'i', 'kbd', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u']);

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function isElement(n: AnyNode): n is Element {
  return n.type === 'tag' || n.type === 'script' || n.type === 'style';
}

function textNodes($: Cheerio$): AnyNode[] {
  const out: AnyNode[] = [];
  const walk = (n: AnyNode) => {
    if (n.type === 'text') out.push(n);
    else if (isElement(n) && !SKIP_TEXT_IN.has(n.name)) (n.children ?? []).forEach(walk);
  };
  $.root()
    .contents()
    .each((_, n) => walk(n));
  return out;
}

/** Path of an internal href (own origin stripped), plus its ?query#hash suffix; null for external. */
function splitInternal(href: string): { path: string; suffix: string } | null {
  const rel = href.replace(OWN_ORIGIN, '');
  if (!rel.startsWith('/') || rel.startsWith('//')) return null;
  const m = /^([^?#]*)(.*)$/.exec(rel)!;
  const path = m[1].length > 1 ? m[1].replace(/\/+$/, '') : m[1];
  return { path, suffix: m[2] };
}

/** A link's href after the internal and dead-source maps; `gone` when the page is 410. */
export function rewriteHref(href: string): { href: string; gone: boolean; changed: boolean } {
  const internal = splitInternal(href);
  if (internal) {
    if (GONE_PATHS.has(internal.path)) return { href, gone: true, changed: true };
    const to = INTERNAL_REWRITES[internal.path];
    if (to) return { href: to + internal.suffix, gone: false, changed: true };
    return { href, gone: false, changed: false };
  }
  const key = href.trim();
  const dead = DEAD_SOURCE_REWRITES[key] ?? DEAD_SOURCE_REWRITES[key.replace(/\/+$/, '')];
  if (dead) return { href: dead, gone: false, changed: true };
  return { href, gone: false, changed: false };
}

/** Brand slips in one string of text. */
export function fixBrandText(text: string): string {
  let out = text;
  for (const [re, to] of BRAND_FIXES) out = out.replace(re, to);
  return out;
}

const MD_LINK = /\[([^\[\]\n]{1,300})\]\(\s*(https?:\/\/[^\s()<>]+|\/[^\s()<>]*)\s*\)/g;
const MD_BOLD = /\*\*(?=\S)([^*\n]{1,400}?\S)\*\*/g;

/** Markdown in a plain-text string → escaped HTML (bold and links only). Null when there is none. */
export function markdownToHtml(text: string): string | null {
  if (!text.includes('**') && !/\]\(/.test(text)) return null;
  let found = false;
  // Tokenise so escaping happens once, on text only.
  const parts: string[] = [];
  let last = 0;
  const re = new RegExp(`${MD_LINK.source}|${MD_BOLD.source}`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const [whole, linkText, url, bold] = m;
    if (linkText !== undefined && !isSafeUrl(url, 'href', 'a')) continue;
    parts.push(esc(text.slice(last, m.index)));
    if (linkText !== undefined) {
      const external = /^https?:/i.test(url);
      parts.push(`<a href="${esc(url)}"${external ? ' rel="noopener noreferrer" target="_blank"' : ''}>${esc(linkText)}</a>`);
    } else {
      parts.push(`<strong>${esc(bold)}</strong>`);
    }
    last = m.index + whole.length;
    found = true;
  }
  if (!found) return null;
  parts.push(esc(text.slice(last)));
  return parts.join('');
}

/** Top-level runs of loose inline content → <p> paragraphs (split at blank lines). Returns the new body HTML, or null if unchanged. */
function wrapLooseParagraphs($: Cheerio$): string | null {
  const root = $.root().get(0)!;
  const kids = [...(root.children ?? [])] as AnyNode[];
  const isInline = (n: AnyNode) => n.type === 'text' || n.type === 'comment' || (isElement(n) && INLINE_TAGS.has(n.name));
  // A fragment with no block element at all (a bare snippet) is left as it is.
  if (!kids.some((n) => n.type === 'tag' && !INLINE_TAGS.has((n as Element).name))) return null;
  const out: string[] = [];
  let changed = false;
  let i = 0;
  while (i < kids.length) {
    if (!isInline(kids[i])) {
      out.push($.html(kids[i]));
      i++;
      continue;
    }
    const run: AnyNode[] = [];
    while (i < kids.length && isInline(kids[i])) run.push(kids[i++]);
    const hasContent = run.some((n) => (n.type === 'text' ? /\S/.test((n as unknown as { data: string }).data) : n.type !== 'comment'));
    if (!hasContent) {
      run.forEach((n) => out.push($.html(n)));
      continue;
    }
    const paras: string[] = [''];
    for (const n of run) {
      if (n.type === 'text') {
        (n as unknown as { data: string }).data.split(/\n[ \t]*\n/).forEach((piece, k) => {
          if (k > 0) paras.push('');
          paras[paras.length - 1] += esc(piece);
        });
      } else {
        paras[paras.length - 1] += $.html(n);
      }
    }
    const html = paras
      .map((p) => p.trim())
      .filter((p) => p && cheerio.load(p, null, false).root().text().trim())
      .map((p) => `<p>${p}</p>`)
      .join('\n');
    out.push('\n' + html + '\n');
    changed = true;
  }
  return changed ? out.join('') : null;
}

function hostOf(href: string): string | null {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/** The next element sibling, skipping whitespace-only text. */
function nextElement(node: AnyNode): Element | null {
  let n = node.next;
  while (n && n.type === 'text' && !/\S/.test((n as unknown as { data: string }).data)) n = n.next;
  return n && isElement(n) ? n : null;
}

function isCitation($: Cheerio$, el: Element | null): boolean {
  if (!el) return false;
  const node = $(el);
  if (node.is('a[href^="#src-"]')) return true;
  return node.is('sup') && node.find('a[href^="#src-"]').length > 0;
}

export type RepairOptions = { locale: Locale };

/**
 * Repair one article body. Input may be stored or sanitised HTML; the output
 * is HTML with the same text except for the listed fixes.
 */
export function repairArticleHtml(html: string, opts: RepairOptions): string {
  if (!html) return html;
  const fa = opts.locale === 'fa';
  let $ = cheerio.load(html, null, false);

  // 3a. Loose top-level text → paragraphs.
  const wrapped = wrapLooseParagraphs($);
  if (wrapped !== null) $ = cheerio.load(wrapped, null, false);

  // 3b + 6. Text nodes: Markdown → HTML, brand slips fixed.
  for (const node of textNodes($)) {
    const t = node as unknown as { data: string };
    const fixed = fixBrandText(t.data);
    const insideLink = $(node).parents('a').length > 0;
    const md = insideLink ? null : markdownToHtml(fixed);
    if (md !== null) $(node).replaceWith(md);
    else if (fixed !== t.data) t.data = fixed;
  }

  // 1. Persian callouts: "Key note:" → «نکته‌ی کلیدی:».
  if (fa) {
    $('strong, b').each((_, el) => {
      const s = $(el);
      if (/^\s*Key\s+note\s*:?\s*$/i.test(s.text())) s.text(KEY_NOTE_FA);
    });
    for (const node of textNodes($)) {
      const t = node as unknown as { data: string };
      if (/^\s*Key\s+note\s*:/i.test(t.data)) t.data = t.data.replace(/^(\s*)Key\s+note\s*:/i, `$1${KEY_NOTE_FA}`);
    }
  }

  // 2, 4, 5. Links.
  $('a[href]').each((_, el) => {
    const a = $(el);
    const href = a.attr('href') ?? '';
    const rw = rewriteHref(href);
    if (rw.gone) {
      a.replaceWith(a.contents());
      return;
    }
    if (rw.changed) a.attr('href', rw.href);
    if (rw.href.startsWith('/fa/') && !fa) {
      a.attr('hreflang', 'fa');
      if (!/\(in Persian\)/.test(a.parent().text())) a.after(' (in Persian)');
    }
    // Empty link: no text, no image.
    if (!a.text().trim() && !a.find('img, svg').length) {
      if (isCitation($, nextElement(el))) {
        a.remove();
        return;
      }
      const host = hostOf(rw.href);
      if (!host) {
        a.remove();
        return;
      }
      a.find('sup').remove();
      a.text(host);
    }
  });

  return $.html();
}
