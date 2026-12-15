#!/usr/bin/env node
// ============================================================================
// scripts/seo-parity-extract.mjs
// SEO/AEO parity snapshot of one page's SERVER-RENDERED HTML.
//
// Used by the seo-parity-guard agent for both jobs:
//   BASELINE  node scripts/seo-parity-extract.mjs https://visaroads.com/fa docs/redesign/seo-baseline/fa.json
//   COMPARE   node scripts/seo-parity-extract.mjs http://localhost:3000/fa /tmp/fa-v2.json \
//               --sitemap http://localhost:3000/sitemap.xml
//
// Options
//   --sitemap <url>   sitemap to check membership against (default: <origin>/sitemap.xml)
//   --canonical-origin <origin>  origin used to look the route up in the sitemap
//                     (default https://visaroads.com, so a localhost build is
//                     checked against the production-style URLs it emits)
//   --fa-paths <file> path to lib/fa/paths.ts for FA_PATHS membership
//                     (default: <repo>/lib/fa/paths.ts if present)
//   --ua <string>     User-Agent (default: generic, no personal details)
//
// GET requests only. Uses cheerio (already a dependency). No JS is executed:
// what this records is exactly what a crawler gets before hydration.
// ============================================================================

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const args = process.argv.slice(2);
const positional = [];
const opts = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) opts[args[i].slice(2)] = args[++i];
  else positional.push(args[i]);
}
const [targetUrl, outPath] = positional;
if (!targetUrl || !outPath) {
  console.error('usage: seo-parity-extract.mjs <url> <out.json> [--sitemap url] [--canonical-origin origin] [--fa-paths file] [--ua ua]');
  process.exit(2);
}

const UA = opts.ua || 'Mozilla/5.0 (compatible; seo-parity-check/1.0)';
const CANONICAL_ORIGIN = (opts['canonical-origin'] || 'https://visaroads.com').replace(/\/$/, '');
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_HOSTS = new Set(['visaroads.com', 'www.visaroads.com']);

const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(' ').filter((t) => /[\p{L}\p{N}]/u.test(t));
const decodePath = (p) => { try { return decodeURI(p); } catch { return p; } };
const normPath = (p) => { const d = decodePath(p); return d.length > 1 ? d.replace(/\/+$/, '') : d; };

async function get(url, redirect = 'manual') {
  return fetch(url, { redirect, headers: { 'user-agent': UA, accept: 'text/html,application/xml;q=0.9,*/*;q=0.8' } });
}

// ---- 1. fetch with manual redirect chain ----------------------------------
const chain = [];
let current = targetUrl;
let res;
for (let hop = 0; hop < 10; hop++) {
  res = await get(current);
  chain.push({ url: current, status: res.status, location: res.headers.get('location') || null });
  if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
    current = new URL(res.headers.get('location'), current).href;
    continue;
  }
  break;
}
const finalUrl = current;
const html = await res.text();
const pageUrl = new URL(finalUrl);
const isInternalHost = (h) => SITE_HOSTS.has(h) || h === pageUrl.host;

const $ = cheerio.load(html);
const problems = [];

// ---- 2. head ---------------------------------------------------------------
const meta = (sel) => { const v = $(sel).first().attr('content'); return v === undefined ? null : v; };
const head = {
  // Next.js streams metadata into <body> when it resolves late (dynamic
  // routes, non-"limited" bots); React hoists it into <head> on hydration.
  // Record the value wherever it is, and where it sat in the raw HTML.
  title: norm($('head title').first().text()) || norm($('title').first().text()) || null,
  titleCount: $('title').length,
  metadataPlacement: {
    title: $('head title').length ? 'head' : ($('title').length ? 'body' : 'missing'),
    description: $('head meta[name="description"]').length ? 'head' : ($('meta[name="description"]').length ? 'body' : 'missing'),
    canonical: $('head link[rel="canonical"]').length ? 'head' : ($('link[rel="canonical"]').length ? 'body' : 'missing'),
    hreflang: $('head link[rel="alternate"][hreflang]').length ? 'head' : ($('link[rel="alternate"][hreflang]').length ? 'body' : 'missing'),
  },
  description: meta('meta[name="description"]'),
  canonical: $('link[rel="canonical"]').attr('href') || null,
  canonicalCount: $('link[rel="canonical"]').length,
  robots: meta('meta[name="robots"]'),
  googlebot: meta('meta[name="googlebot"]'),
  xRobotsTag: res.headers.get('x-robots-tag'),
  htmlLang: $('html').attr('lang') || null,
  htmlDir: $('html').attr('dir') || null,
  og: {},
  twitter: {},
  hreflang: $('link[rel="alternate"][hreflang]').map((_, el) => ({ hreflang: $(el).attr('hreflang'), href: $(el).attr('href') })).get(),
};
$('meta[property^="og:"]').each((_, el) => { head.og[$(el).attr('property')] = $(el).attr('content'); });
$('meta[name^="twitter:"]').each((_, el) => { head.twitter[$(el).attr('name')] = $(el).attr('content'); });

// ---- 3. JSON-LD ------------------------------------------------------------
function collectTypes(node, out) {
  if (Array.isArray(node)) { node.forEach((n) => collectTypes(n, out)); return; }
  if (node && typeof node === 'object') {
    if (node['@type']) [].concat(node['@type']).forEach((t) => out.add(t));
    Object.values(node).forEach((v) => collectTypes(v, out));
  }
}
function findByType(node, type, out = []) {
  if (Array.isArray(node)) node.forEach((n) => findByType(n, type, out));
  else if (node && typeof node === 'object') {
    if ([].concat(node['@type'] || []).includes(type)) out.push(node);
    Object.values(node).forEach((v) => findByType(v, type, out));
  }
  return out;
}
const jsonld = [];
$('script[type="application/ld+json"]').each((i, el) => {
  const raw = $(el).contents().text();
  try {
    const data = JSON.parse(raw);
    const types = new Set(); collectTypes(data, types);
    jsonld.push({ index: i, valid: true, topLevelType: Array.isArray(data) ? data.map((d) => d['@type']) : (data['@type'] || (data['@graph'] ? '@graph' : null)), types: [...types], hash: sha(JSON.stringify(data)), data });
  } catch (e) {
    jsonld.push({ index: i, valid: false, error: String(e.message), raw: raw.slice(0, 2000), hash: sha(raw) });
    problems.push(`JSON-LD block ${i} does not parse: ${e.message}`);
  }
});
const allLd = jsonld.filter((b) => b.valid).map((b) => b.data);
const structured = {
  types: [...new Set(jsonld.flatMap((b) => b.types || []))].sort(),
  propertyValues: findByType(allLd, 'PropertyValue').map((p) => ({ name: p.name ?? p.propertyID ?? null, value: p.value ?? null, unitText: p.unitText ?? null })),
  faqQuestions: findByType(allLd, 'Question').map((q) => ({ question: norm(q.name), answerHash: sha(norm(q.acceptedAnswer?.text || '')) })),
  breadcrumbs: findByType(allLd, 'BreadcrumbList').map((b) => (b.itemListElement || []).map((li) => ({ position: li.position, name: li.name ?? li.item?.name, item: typeof li.item === 'string' ? li.item : li.item?.['@id'] ?? null }))),
  itemLists: findByType(allLd, 'ItemList').map((l) => ({ name: l.name ?? null, count: (l.itemListElement || []).length, items: (l.itemListElement || []).map((li) => li.name ?? li.item?.name ?? li.url ?? li.item?.url ?? null) })),
  offerCatalogs: findByType(allLd, 'OfferCatalog').map((c) => ({ name: c.name ?? null, count: (c.itemListElement || []).length, items: (c.itemListElement || []).map((o) => o.itemOffered?.name ?? o.name ?? null) })),
  organizations: [...findByType(allLd, 'ProfessionalService'), ...findByType(allLd, 'Organization')].map((o) => ({ type: o['@type'], name: o.name ?? null, url: o.url ?? null, sameAs: o.sameAs ?? null })),
};

// ---- 4. body: headings, text, sections, links, images ----------------------
// Strip things a crawler does not treat as page copy.
$('script, style, noscript, template').remove();

// Text with a space at every element boundary except inline formatting tags,
// so <span class="block">a</span><span>b</span> reads "a b" as rendered.
// Same rule in BASELINE and COMPARE, which is what matters for the diff.
const INLINE = new Set(['b', 'strong', 'em', 'i', 'u', 'small', 'sup', 'sub', 'mark', 'abbr', 'code', 'bdi', 'bdo', 'q', 's', 'time', 'data', 'wbr']);
function textOf(node) {
  const parts = [];
  const rec = (n) => {
    if (n.type === 'text') { parts.push(n.data); return; }
    if (n.type !== 'tag') return;
    const gap = !INLINE.has(n.tagName);
    if (gap) parts.push(' ');
    (n.children || []).forEach(rec);
    if (gap) parts.push(' ');
  };
  [].concat(node).forEach((n) => (n.children || []).forEach(rec));
  return norm(parts.join(''));
}

const regionOf = (el) => {
  const r = $(el).closest('header, nav, main, footer, aside').first();
  return r.length ? r[0].tagName : 'body';
};
const isHidden = (el) => $(el).closest('[hidden], [aria-hidden="true"]').length > 0;

const headings = $('h1, h2, h3, h4, h5, h6').map((_, el) => ({
  level: Number(el.tagName[1]), text: textOf(el), rawText: norm($(el).text()), region: regionOf(el), hidden: isHidden(el),
})).get();
const h1s = headings.filter((h) => h.level === 1);
if (h1s.length !== 1) problems.push(`${h1s.length} h1 elements`);

// Walk text in document order, splitting into sections at h1/h2.
const sections = [];
let sec = { heading: '(before first h1/h2)', level: 0, parts: [] };
function walk(node) {
  if (node.type === 'text') { sec.parts.push(node.data); return; }
  if (node.type !== 'tag') return;
  const tag = node.tagName;
  if (tag === 'h1' || tag === 'h2') {
    sections.push(sec);
    sec = { heading: textOf(node), level: Number(tag[1]), parts: [] };
  }
  const gap = !INLINE.has(tag);
  if (gap) sec.parts.push(' ');
  (node.children || []).forEach(walk);
  if (gap) sec.parts.push(' ');
}
const bodyEl = $('body')[0];
(bodyEl?.children || []).forEach(walk);
sections.push(sec);
const sectionsOut = sections
  .map((s) => { const t = norm(s.parts.join('')); return { heading: s.heading, level: s.level, words: words(t).length, hash: sha(t), text: t }; })
  .filter((s) => s.words > 0 || s.level > 0);

const bodyText = norm(sectionsOut.map((s) => s.text).join(' '));
const hiddenText = norm($('[hidden], [aria-hidden="true"]').map((_, el) => textOf(el)).get().join(' '));
const mainText = $('main').length ? textOf($('main')[0]) : '';

const internalLinks = [];
const externalLinks = [];
$('a[href]').each((_, el) => {
  const href = $(el).attr('href');
  if (/^(mailto:|tel:|javascript:|#)/i.test(href)) {
    internalLinks.push({ href, path: href, anchor: textOf(el) || $(el).attr('aria-label') || $(el).find('img').attr('alt') || '', region: regionOf(el), kind: href.split(':')[0] });
    return;
  }
  let u; try { u = new URL(href, finalUrl); } catch { problems.push(`unparseable href ${href}`); return; }
  const rec = {
    href,
    anchor: textOf(el) || $(el).attr('aria-label') || $(el).find('img').attr('alt') || '',
    region: regionOf(el),
    rel: $(el).attr('rel') || null,
    target: $(el).attr('target') || null,
  };
  if (isInternalHost(u.host)) internalLinks.push({ ...rec, path: normPath(u.pathname) + u.search + u.hash });
  else externalLinks.push({ ...rec, host: u.host });
});

const images = $('img').map((_, el) => {
  const alt = $(el).attr('alt');
  return { src: $(el).attr('src') || $(el).attr('data-src') || null, alt: alt ?? null, altMissing: alt === undefined, altEmpty: alt !== undefined && norm(alt) === '', region: regionOf(el), width: $(el).attr('width') || null, height: $(el).attr('height') || null };
}).get();
const svgTitles = $('svg').map((_, el) => ({ role: $(el).attr('role') || null, ariaLabel: $(el).attr('aria-label') || null, title: norm($(el).find('title').first().text()) || null, ariaHidden: $(el).attr('aria-hidden') === 'true' })).get();

// ---- 5. sitemap + FA_PATHS membership -------------------------------------
const routePath = normPath(pageUrl.pathname);
const canonicalUrl = CANONICAL_ORIGIN + (routePath === '/' ? '' : routePath);
const sitemap = { source: opts.sitemap || `${pageUrl.origin}/sitemap.xml`, fetched: false, inSitemap: null, matched: null, urlCount: 0, error: null };
try {
  const locs = [];
  const queue = [sitemap.source];
  for (let n = 0; queue.length && n < 20; n++) {
    const sm = queue.shift();
    const r = await get(sm, 'follow');
    if (!r.ok) throw new Error(`${sm} -> HTTP ${r.status}`);
    const xml = await r.text();
    const isIndex = /<sitemapindex/i.test(xml);
    const found = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, '&'));
    if (isIndex) queue.push(...found); else locs.push(...found);
  }
  sitemap.fetched = true;
  sitemap.urlCount = locs.length;
  const want = normPath(new URL(canonicalUrl).pathname);
  const hit = locs.find((l) => { try { const u = new URL(l); return normPath(u.pathname) === want && SITE_HOSTS.has(u.host); } catch { return false; } });
  sitemap.inSitemap = Boolean(hit);
  sitemap.matched = hit || null;
} catch (e) { sitemap.error = String(e.message); problems.push(`sitemap: ${e.message}`); }

const faPathsFile = opts['fa-paths'] || resolve(REPO, 'lib/fa/paths.ts');
const faPaths = { file: faPathsFile, checked: false, inFaPaths: null, note: 'read from the working tree, which may not be main' };
if (routePath === '/fa' || routePath.startsWith('/fa/')) {
  if (existsSync(faPathsFile)) {
    const src = readFileSync(faPathsFile, 'utf8');
    const block = src.match(/FA_PATHS\s*=\s*\[([\s\S]*?)\]/);
    const list = block ? [...block[1].matchAll(/'([^']*)'/g)].map((m) => m[1]) : [];
    faPaths.checked = true;
    faPaths.inFaPaths = list.includes(routePath.replace(/^\/fa/, ''));
  }
} else faPaths.note = 'not a /fa route';

// ---- 6. sanity flags --------------------------------------------------------
if (!head.canonical) problems.push('no canonical');
for (const [k, v] of Object.entries(head.metadataPlacement)) if (v === 'body') problems.push(`${k} rendered in <body> (streamed metadata), not <head>`);
if (head.canonicalCount > 1) problems.push(`${head.canonicalCount} canonical links`);
if (head.titleCount > 1) problems.push(`${head.titleCount} <title> elements`);
if (!head.description) problems.push('no meta description');
if (/noindex/i.test(`${head.robots} ${head.googlebot} ${head.xRobotsTag}`)) problems.push('noindex present');
const missingAlt = images.filter((i) => i.altMissing).length;
if (missingAlt) problems.push(`${missingAlt} <img> without alt attribute`);
const dupAnchors = {};
internalLinks.forEach((l) => { if (!l.anchor) dupAnchors.__empty = (dupAnchors.__empty || 0) + 1; });
if (dupAnchors.__empty) problems.push(`${dupAnchors.__empty} internal links with no accessible anchor text`);
if (!head.hreflang.some((h) => h.hreflang === 'x-default')) problems.push('no x-default hreflang');

const out = {
  extractor: 'scripts/seo-parity-extract.mjs v1.1',
  capturedAt: new Date().toISOString(),
  requestedUrl: targetUrl,
  finalUrl,
  route: routePath,
  http: {
    status: res.status,
    redirectChain: chain,
    headers: Object.fromEntries(['content-type', 'x-robots-tag', 'link', 'cache-control', 'x-nextjs-cache', 'content-language'].map((h) => [h, res.headers.get(h)])),
    htmlBytes: Buffer.byteLength(html),
    htmlHash: sha(html),
  },
  head,
  headings: { h1: h1s.map((h) => h.text), h1Count: h1s.length, count: headings.length, outline: headings },
  body: {
    wordCount: words(bodyText).length,
    mainWordCount: words(mainText).length,
    hiddenWordCount: words(hiddenText).length,
    textHash: sha(bodyText),
    sections: sectionsOut,
  },
  links: {
    internalCount: internalLinks.length,
    internalUniquePaths: [...new Set(internalLinks.map((l) => l.path))].length,
    externalCount: externalLinks.length,
    internal: internalLinks,
    external: externalLinks,
  },
  images: { count: images.length, missingAlt, emptyAlt: images.filter((i) => i.altEmpty).length, list: images, svgCount: svgTitles.length, svgs: svgTitles },
  jsonld: { blockCount: jsonld.length, ...structured, blocks: jsonld },
  sitemap,
  faPaths,
  problems,
};

mkdirSync(dirname(resolve(outPath)), { recursive: true });
writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({
  out: outPath, status: out.http.status, chain: chain.length, title: head.title, h1: out.headings.h1, headings: out.headings.count,
  words: out.body.wordCount, internal: out.links.internalCount, external: out.links.externalCount, images: out.images.count,
  jsonldTypes: out.jsonld.types, hreflang: head.hreflang.map((h) => h.hreflang), inSitemap: sitemap.inSitemap, problems,
}, null, 2));
