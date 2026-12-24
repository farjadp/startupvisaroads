import { describe, it, expect } from 'vitest';
import {
  DEAD_SOURCE_REWRITES,
  INTERNAL_REWRITES,
  KEY_NOTE_FA,
  fixBrandText,
  markdownToHtml,
  repairArticleHtml,
  rewriteHref,
} from '../article-repair';
import { applyCitations } from '../evidence';
import { houseStyle } from '../pipeline';
import { BRAND_FACTS } from '../inventory';
import { sanitizeHtml } from '@/lib/sanitize';

const fa = (html: string) => repairArticleHtml(html, { locale: 'fa' });
const en = (html: string) => repairArticleHtml(html, { locale: 'en' });

describe('1. Persian "Key note:" label', () => {
  it('replaces the strong label in Persian articles', () => {
    const out = fa('<div class="p-5 border-r-4"><strong>Key note:</strong> مسیرهای متخصصان</div>');
    expect(out).toContain(`<strong>${KEY_NOTE_FA}</strong> مسیرهای متخصصان`);
    expect(out).not.toContain('Key note');
  });
  it('replaces a leading plain-text label too', () => {
    expect(fa('<div>Key note: متن</div>')).toBe(`<div>${KEY_NOTE_FA} متن</div>`);
  });
  it('leaves English articles alone', () => {
    expect(en('<div><strong>Key note:</strong> text</div>')).toContain('<strong>Key note:</strong>');
  });
  it('the prompt asks for the Persian label in Persian and the English one in English', () => {
    expect(houseStyle('fa')).toContain(`<strong>${KEY_NOTE_FA}</strong>`);
    expect(houseStyle('fa')).not.toContain('<strong>Key note:</strong>');
    expect(houseStyle('en')).toContain('<strong>Key note:</strong>');
  });
});

describe('2. empty links', () => {
  // The live markup on /en/blog/express-entry-crs-changes-2026-skilled-workers-impact.
  const live =
    '<p>alike <a href="https://www.canada.ca/en/x.html" rel="noopener noreferrer" target="_blank"><sup></sup></a><a href="#src-1">[1]</a>.</p>';
  it('drops an empty link that sits before a [n] citation', () => {
    expect(en(live)).toBe('<p>alike <a href="#src-1">[1]</a>.</p>');
  });
  it('drops it before a sup-wrapped citation as well', () => {
    expect(fa('<p>x <a href="https://a.gov/x"><sup></sup></a> <sup><a href="#src-2">[2]</a></sup></p>')).toBe('<p>x  <sup><a href="#src-2">[2]</a></sup></p>');
  });
  it('labels a lone empty external link with its domain', () => {
    expect(en('<p>see <a href="https://www.canada.ca/en/x.html"><sup></sup></a>.</p>')).toBe('<p>see <a href="https://www.canada.ca/en/x.html">canada.ca</a>.</p>');
  });
  it('removes a lone empty internal link and keeps image links', () => {
    expect(en('<p>a <a href="/en/pnp"></a> b</p>')).toBe('<p>a  b</p>');
    expect(en('<p><a href="/en/pnp"><img src="/x.png" alt="x"></a></p>')).toContain('<img');
  });
  it('the autopilot unwraps a linked [Sn] marker before numbering it', () => {
    const pack = {
      items: [{ ref: 'S1', title: 'Doc', url: 'https://www.canada.ca/s1', trust: 'official', locator: '', publishedAt: null }],
      rendered: '',
    } as never;
    const out = applyCitations('<p>Claim <a href="https://www.canada.ca/s1">[S1]</a>.</p>', pack, 'en').html;
    expect(out).toContain('Claim<sup class="text-[0.7em] align-super"><a href="#src-1" class="no-underline">[1]</a></sup>.');
    expect(out).not.toMatch(/<a href="https:\/\/www\.canada\.ca\/s1">\s*<sup/);
  });
});

describe('3. raw Markdown', () => {
  it('converts bold and links in a text string, escaping text', () => {
    expect(markdownToHtml('a **b <c>** d')).toBe('a <strong>b &lt;c&gt;</strong> d');
    expect(markdownToHtml('([Study in Finland](https://www.studyinfinland.fi/))')).toBe(
      '(<a href="https://www.studyinfinland.fi/" rel="noopener noreferrer" target="_blank">Study in Finland</a>)',
    );
    expect(markdownToHtml('[Pricing](/en/pricing)')).toBe('<a href="/en/pricing">Pricing</a>');
    expect(markdownToHtml('plain')).toBeNull();
  });
  it('never makes a link with an unsafe scheme or breaks out of the attribute', () => {
    expect(markdownToHtml('[x](javascript:alert(1))')).toBeNull();
    const out = repairArticleHtml('<p>[x](https://a.gov/"onmouseover="alert(1))</p>', { locale: 'en' });
    // The quote in the URL stops the match: the text stays text, no element and no attribute is made.
    expect(sanitizeHtml(out)).not.toContain('<a');
    const out2 = repairArticleHtml('<p>[x](https://a.gov/a&quot;b)</p>', { locale: 'en' });
    expect(out2).toContain('href="https://a.gov/a&quot;b"');
  });
  it('wraps loose top-level text into paragraphs and converts its Markdown (live /en/blog/how-to-file-income-tax-as-a-newcomer-in-canada)', () => {
    const live =
      '<h2>What counts?</h2>\nIn Canada, residency drives tax. **Residential ties trigger residency.**\n\nSecond paragraph with [Visto per l\'Italia](https://vistoperitalia.esteri.it/) site.\n\n<ul><li>x</li></ul>';
    const out = en(live);
    expect(out).toContain('<p>In Canada, residency drives tax. <strong>Residential ties trigger residency.</strong></p>');
    expect(out).toContain(
      '<p>Second paragraph with <a href="https://vistoperitalia.esteri.it/" rel="noopener noreferrer" target="_blank">Visto per l\'Italia</a> site.</p>',
    );
    expect(out).toContain('<ul><li>x</li></ul>');
    expect(out).not.toContain('**');
  });
  it('converts Markdown inside table cells and leaves code alone', () => {
    expect(en('<table><tr><td>**Fee**</td></tr></table>')).toContain('<td><strong>Fee</strong></td>');
    expect(en('<p><code>**x**</code></p>')).toBe('<p><code>**x**</code></p>');
  });
  it('keeps the quick-facts script intact', () => {
    const s = '<script type="application/json" id="quick-facts-data">{"level":"**x**"}</script>\n<p>a</p>';
    expect(en(s)).toContain('{"level":"**x**"}');
  });
});

describe('4. internal link rewrites', () => {
  it.each(Object.entries(INTERNAL_REWRITES))('%s → %s', (from, to) => {
    expect(rewriteHref(from).href).toBe(to);
  });
  it('handles absolute own-host URLs, trailing slashes and hashes', () => {
    expect(rewriteHref('https://visaroads.com/en/europe/finland/#cost').href).toBe('/en/country/finland#cost');
    expect(rewriteHref('https://www.visaroads.com/en/canada-startup-visa').href).toBe('/en/startup-visa-canada');
    expect(rewriteHref('/en/europe/netherlands').changed).toBe(false);
  });
  it('unwraps links to 410 posts', () => {
    expect(en('<p>see <a href="/en/blog/finding-the-perfect-co-working-space-in-the-netherlands">co-working</a>.</p>')).toBe('<p>see co-working.</p>');
    expect(en('<p><a href="https://visaroads.com/en/blog/the-ultimate-guide-to-renting-a-meeting-room-in-the-netherlands">rooms</a></p>')).toBe('<p>rooms</p>');
  });
  it('marks the Persian-only webinar from English articles', () => {
    const out = en('<p>Join the <a href="/en/webinar">webinar</a>.</p>');
    expect(out).toBe('<p>Join the <a href="/fa/webinar" hreflang="fa">webinar</a> (in Persian).</p>');
    expect(fa('<p><a href="/fa/webinar">وبینار</a></p>')).toBe('<p><a href="/fa/webinar">وبینار</a></p>');
  });
});

describe('5. dead official sources', () => {
  it.each(Object.entries(DEAD_SOURCE_REWRITES))('%s → %s', (from, to) => {
    expect(rewriteHref(from).href).toBe(to);
    expect(new URL(to).protocol).toBe('https:');
  });
  it('rewrites the href in the body and leaves live links alone', () => {
    expect(fa('<a href="https://www.ontario.ca/page/apply-ohip">OHIP</a>')).toBe('<a href="https://www.ontario.ca/page/apply-ohip-and-get-health-card">OHIP</a>');
    expect(fa('<a href="https://startupestonia.ee/visa/">x</a>')).toContain('https://startupestonia.ee/startup-visa/');
    expect(fa('<a href="https://www.canada.ca/en.html">x</a>')).toBe('<a href="https://www.canada.ca/en.html">x</a>');
  });
});

describe('6. brand slips', () => {
  it('fixes the live Persian sentence (/fa/blog/canada-provincial-program-skilled-workers-no-investment)', () => {
    const out = fa('<p>تطبیق دهید. Startup Visa Roads (محصول اشاوید، مستقر در تورنتو) به‌عنوان مشاور فعالیت نمی‌کند.</p>');
    expect(out).toBe('<p>تطبیق دهید. VisaRoads (از شرکت‌های Ashavid Inc.، مستقر در انتاریو) به‌عنوان مشاور فعالیت نمی‌کند.</p>');
  });
  it('fixes English and Persian spellings of the brand', () => {
    expect(fixBrandText('VisaRoads is a product of Ashavid, based in Toronto, Ontario.')).toBe('VisaRoads is owned by Ashavid Inc., based in Ontario.');
    expect(fixBrandText('Ashavid, based in Toronto')).toBe('Ashavid Inc., based in Ontario');
    expect(fixBrandText('Startup Visa Roads and Visa Roads')).toBe('VisaRoads and VisaRoads');
    expect(fixBrandText('تیم استارتاپ ویزا رودز و ویزا رودز و ویزارودز')).toBe('تیم VisaRoads و VisaRoads و VisaRoads');
    expect(fixBrandText('VisaRoads Inc. and Ashavid Inc.')).toBe('VisaRoads Inc. and Ashavid Inc.');
    // Live variants (audit pages, 24 Dec 2026).
    expect(fixBrandText('تیم VisaRoads (زیرمجموعه آشاویـد در تورنتو) طبق')).toBe('تیم VisaRoads (زیرمجموعه Ashavid Inc. در انتاریو) طبق');
    expect(fixBrandText('VisaRoads (از شرکت‌های Ashavid Inc.، تورنتو) ارائه‌دهنده')).toBe('VisaRoads (از شرکت‌های Ashavid Inc.، انتاریو) ارائه‌دهنده');
    expect(fixBrandText('در VisaRoads با برند Ashavid و دفتر تورنتو، نقش')).toBe('در VisaRoads با برند Ashavid Inc. و دفتری در انتاریو، نقش');
    // Geography is not a brand slip.
    expect(fixBrandText('compared to Toronto or London')).toBe('compared to Toronto or London');
    expect(fixBrandText('سکونت در ونکوور یا تورنتو')).toBe('سکونت در ونکوور یا تورنتو');
  });
  it('never touches URLs', () => {
    expect(fa('<a href="https://x.com/startup-visa-roads">Visa Roads</a>')).toBe('<a href="https://x.com/startup-visa-roads">VisaRoads</a>');
  });
  it('the prompts no longer teach the slip', () => {
    expect(BRAND_FACTS).not.toMatch(/Toronto/);
    expect(BRAND_FACTS).toContain('Ashavid Inc.');
    expect(houseStyle('fa')).toContain('VisaRoads Inc.');
  });
});

describe('idempotence', () => {
  it('a repaired body is unchanged by a second pass', () => {
    const body = '<h2>x</h2>\nA **b** [c](https://www.ontario.ca/page/apply-ohip)\n\nd <a href="/en/webinar">w</a>';
    const once = en(body);
    expect(en(once)).toBe(once);
  });
});
