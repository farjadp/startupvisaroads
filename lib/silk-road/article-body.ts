// ============================================================================
// lib/silk-road/article-body.ts
// Render-time normaliser for the v2 article page (spec 12 §5c, §5f, §5h).
// Runs on the server AFTER sanitizeHtml, on the HTML the live page would
// render (quick facts extracted, related box injected). It never changes
// the article's text and never touches the stored HTML:
//   · strips the legacy styling (class / style on every element outside
//     inline SVG), so no acid or #1a1a1a utility reaches the v2 page;
//   · marks the blocks the prose styles by data-sr (note, table, figure,
//     related, where) and remaps the number figure's colours to tokens;
//   · gives every h2/h3 a stable, unique id (from its text) for the TOC;
//   · extracts the autopilot sources block so the page renders it after the
//     FAQ, every item keeping its id="src-n" for the inline [n] citations;
//   · wraps Latin runs in <bdi dir="ltr"> and marks external links.
// Tested on real stored articles: lib/silk-road/__tests__/article-body.test.ts.
// ============================================================================
import * as cheerio from 'cheerio';
import type { AnyNode, Element } from 'domhandler';

export type TocItem = { id: string; text: string };
export type BodySources = { note: string; items: { id: string; html: string }[] };
export type NormalisedBody = { html: string; toc: TocItem[]; sources: BodySources | null };

/** Ids the page itself uses (spec 12 §5c): a heading never takes one. */
export const RESERVED_IDS = [
  'main-content',
  'article-body',
  'toc-heading',
  'faq-heading',
  'sources-heading',
  'related-heading',
  'short-answer-label',
  'ledger-label',
  'reading-status',
  'copy-status',
];
const RESERVED_PREFIX = /^(faq-|src-)/;

/** The live related box's label (lib/blog.ts buildRelatedArticleBox, fa). */
const RELATED_LABEL = 'مطالعه پیشنهادی';
/** The live English related box's label (buildRelatedArticleBox, en). */
const RELATED_LABEL_EN = 'RECOMMENDED READING';
/** The live sources heading (lib/autopilot/evidence.ts applyCitations, fa). */
const SOURCES_LABEL = 'منابع';

/** A heading's id from its text (spec 12 §5c rule 1): Persian kept, Latin lower-cased, punctuation dropped. */
export function headingSlug(text: string): string {
  const parts = text
    .replace(/[«»:؛،.?؟!()"'\[\]{}<>\/\\|*+=,;]/g, ' ')
    .replace(/[\u200c\s]+/g, '-')
    .toLowerCase()
    .split('-')
    .filter(Boolean);
  // Digits-only runs at either end go ("۲۰۲۶" in «مسیرهای ۲۰۲۶» stays only in the middle).
  while (parts.length && /^[\d۰-۹]+$/.test(parts[0])) parts.shift();
  while (parts.length && /^[\d۰-۹]+$/.test(parts[parts.length - 1])) parts.pop();
  return parts.join('-');
}

// Classes the number figure keeps, by role (spec 12 §5h): the live dark/acid
// card recoloured with tokens; layout classes are the renderer's own.
const NUMBER_FIGURE = {
  ground: 'flex flex-col gap-5 rounded-sr-strip bg-sr-deep px-6 py-7 text-white sm:px-8 sm:py-8',
  eyebrow: 'flex items-center justify-between gap-3 text-[13px] font-bold text-white/75',
  bar: 'block h-1 w-6 bg-sr-saffron',
  big: 'font-sr-num text-[clamp(2.5rem,6vw,3.75rem)] font-black leading-none text-sr-saffron',
  caption: 'max-w-[44ch] text-[1em] leading-[1.8] text-white',
  source: 'border-t border-white/15 pt-4 text-[0.8em] text-white/75',
  svg: 'block h-auto w-full overflow-visible',
};

const LATIN_RUN = /[A-Za-z][A-Za-z0-9&.\-+/'’]*(?:[ ][A-Za-z0-9][A-Za-z0-9&.\-+/'’]*)*/g;
const NO_BDI_INSIDE = new Set(['a', 'svg', 'code', 'pre', 'th', 'bdi', 'script', 'style', 'title', 'text', 'tspan']);

function isElement(n: AnyNode): n is Element {
  return n.type === 'tag' || n.type === 'script' || n.type === 'style';
}

function insideSvg($: cheerio.CheerioAPI, el: Element): boolean {
  return el.name === 'svg' || $(el).parents('svg').length > 0;
}

/** The site's own hosts: visaroads.com, www., and NEXT_PUBLIC_SITE_URL's host. */
export function ownHosts(env: Record<string, string | undefined> = process.env): Set<string> {
  const hosts = new Set(['visaroads.com', 'www.visaroads.com']);
  try {
    if (env.NEXT_PUBLIC_SITE_URL) hosts.add(new URL(env.NEXT_PUBLIC_SITE_URL).hostname.toLowerCase());
  } catch {
    // a malformed value adds nothing
  }
  return hosts;
}

export function isOwnHost(href: string, env: Record<string, string | undefined> = process.env): boolean {
  try {
    return ownHosts(env).has(new URL(href).hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * English (`locale: 'en'`, the /en v2 article): the live English related-box
 * label is recognised, the sources block stays where the article puts it (the
 * live English page renders it there, before the FAQ), and links get no added
 * marks, so the body's text, headings and link texts are the live page's.
 */
export type NormaliseOptions = { locale?: 'fa' | 'en' };

export function normaliseBody(safeHtml: string, opts: NormaliseOptions = {}): NormalisedBody {
  const en = opts.locale === 'en';
  const $ = cheerio.load(safeHtml, null, false);

  // 1. h1 → h2 (autopilot never writes one; an old hand-edited article might).
  $('h1').each((_, el) => {
    el.tagName = 'h2';
  });

  // 2. The sources block: extracted whole, items keep their ids and links.
  let sources: BodySources | null = null;
  $('section').each((_, el) => {
    if (sources || en) return;
    const s = $(el);
    const h = s.children('h2').first();
    const items = s.find('ol > li[id^="src-"]');
    if (h.text().trim() !== SOURCES_LABEL || items.length === 0) return;
    sources = {
      note: s.children('p').first().text().trim(),
      items: items
        .map((__, li) => {
          const item = $(li);
          item.find('[class]').each((___, c) => {
            const node = $(c);
            if (node.is('span') && /opacity/.test(node.attr('class') ?? '')) node.attr('data-sr', 'where');
            node.removeAttr('class');
          });
          return { id: item.attr('id') ?? '', html: item.html() ?? '' };
        })
        .get(),
    };
    s.remove();
  });

  // 3. Blocks the prose styles, recognised by the markup the writers emit.
  $('div').each((_, el) => {
    const d = $(el);
    const cls = d.attr('class') ?? '';
    const label = d.children('span').first().text().trim();
    if (label === (en ? RELATED_LABEL_EN : RELATED_LABEL) && d.children('a').length) {
      d.attr('data-sr', 'related');
      d.children('span').first().attr('data-sr', 'related-label');
      el.tagName = 'aside';
      d.attr('aria-label', en ? 'Recommended reading' : 'مطالعه‌ی پیشنهادی');
      d.removeAttr('dir');
      return;
    }
    if (/border-[lrs]-4/.test(cls) && !d.parents('figure').length) d.attr('data-sr', 'note');
  });
  // Link cards: a <ul class="link-cards"> whose items are one link each (title span + sub span).
  $('ul.link-cards').each((_, el) => {
    const u = $(el);
    u.attr('data-sr', 'links');
    u.find('li > a').each((__, link) => {
      const spans = $(link).children('span').not('[data-sr-added]');
      spans.eq(0).attr('data-sr', 'link-title');
      spans.eq(1).attr('data-sr', 'link-sub');
    });
  });
  // Drawn blocks in hand-written articles: class="vr-<name>" → data-sr="<name>", styled by the article prose (price cards, payment stages).
  $('[class^="vr-"]').each((_, el) => {
    const d = $(el);
    const name = (d.attr('class') ?? '').split(/\s+/)[0].slice(3);
    if (/^[a-z0-9-]+$/.test(name)) d.attr('data-sr', name);
  });
  $('table').each((_, el) => {
    const t = $(el);
    if (t.parent().attr('data-sr') === 'table') return;
    t.wrap(`<div data-sr="table" role="region" aria-label="${en ? 'Table' : 'جدول'}" tabindex="0"></div>`);
  });
  $('figure').each((_, el) => {
    const f = $(el);
    if (f.is('[data-number-figure]')) {
      const ground = f.children('div').first();
      ground.attr('class', NUMBER_FIGURE.ground);
      const parts = ground.children();
      parts.each((i, p) => {
        const node = $(p);
        if (i === 0 && node.is('div')) {
          node.attr('class', NUMBER_FIGURE.eyebrow);
          node.find('span[aria-hidden]').attr('class', NUMBER_FIGURE.bar);
        } else if (node.is('svg')) node.attr('class', NUMBER_FIGURE.svg);
        else if (i === 1) node.attr('class', NUMBER_FIGURE.big);
        else if (i === parts.length - 1 && node.is('span')) node.attr('class', NUMBER_FIGURE.source);
        else if (node.is('span')) node.attr('class', NUMBER_FIGURE.caption);
      });
      return;
    }
    f.attr('data-sr', 'figure');
    if (f.find('svg').length) f.children('div').first().attr('data-sr', 'figure-scroll');
  });

  // 4. Strip legacy class and style everywhere except inline SVG and the remapped number figure.
  $('*').each((_, el) => {
    if (!isElement(el)) return;
    if (insideSvg($, el)) return;
    const node = $(el);
    if (node.parents('[data-number-figure]').length && node.attr('class') && Object.values(NUMBER_FIGURE).includes(node.attr('class')!)) return;
    node.removeAttr('class');
    node.removeAttr('style');
  });

  // 5. Heading ids: existing ids reserved first, then unique slugs from the text.
  const taken = new Set<string>(RESERVED_IDS);
  $('[id]').each((_, el) => {
    const id = $(el).attr('id');
    if (id) taken.add(id);
  });
  const toc: TocItem[] = [];
  let n = 0;
  $('h2, h3').each((_, el) => {
    const h = $(el);
    n++;
    const text = h.text().replace(/\s+/g, ' ').trim();
    if (!h.attr('id')) {
      const base = headingSlug(text) || `section-${n}`;
      let id = base;
      let k = 2;
      while (taken.has(id) || RESERVED_PREFIX.test(id)) id = `${base}-${k++}`;
      taken.add(id);
      h.attr('id', id);
    }
    if (el.tagName === 'h2' && text) toc.push({ id: h.attr('id')!, text });
  });

  // 6. External links: a trailing ↗ and a screen-reader note, both marked as added (not article text).
  //    An absolute link to the site itself is internal and gets neither.
  $('a[href^="http"]').each((_, el) => {
    if (en) return;
    const a = $(el);
    if (a.parents('[data-number-figure]').length) return;
    if (isOwnHost(a.attr('href') ?? '')) return;
    a.append('<span data-sr-added="" aria-hidden="true"> ↗</span><span data-sr-added="" class="sr-only"> (پیوند بیرونی)</span>');
  });

  // 7. Latin runs in Persian prose → <bdi dir="ltr">, text unchanged.
  const wrapLatin = (node: AnyNode) => {
    if (isElement(node)) {
      if (NO_BDI_INSIDE.has(node.name) || node.attribs?.['data-sr-added'] !== undefined) return;
      [...(node.children ?? [])].forEach(wrapLatin);
      return;
    }
    if (node.type !== 'text') return;
    const text = (node as unknown as { data: string }).data;
    if (!/[A-Za-z]/.test(text) || !/[؀-ۿ]/.test(text)) return;
    const html = text.replace(/[&<>]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;')).replace(LATIN_RUN, (m) => `<bdi dir="ltr">${m}</bdi>`);
    $(node).replaceWith(html);
  };
  if (!en)
    $.root()
      .contents()
      .each((_, node) => wrapLatin(node));

  return { html: $.html(), toc, sources };
}

/** The visible text of article HTML, whitespace collapsed, added marks excluded (for parity checks). */
export function bodyText(html: string): string {
  const $ = cheerio.load(html, null, false);
  $('[data-sr-added]').remove();
  return $.root().text().replace(/\s+/g, ' ').trim();
}
