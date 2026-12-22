import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

let pathname = '/';
vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => pathname,
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn(), getTranslations: vi.fn(async () => (k: string) => k) }));
vi.mock('next-intl', () => ({ useTranslations: () => (k: string) => k }));
vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var', className: 'font-sr-num-cls' }) }));
vi.mock('@/lib/prisma', () => ({ default: { article: { findMany: vi.fn(async () => []) } } }));

const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');

const homeHtml = async () => {
  const { default: SrHome } = await import('@/components/silk-road/home/SrHome');
  return renderToStaticMarkup(React.createElement(SrHome, { articles: [] }));
};

describe('v2 home copy after Farjad’s review (14 Dec 2026)', () => {
  it('the journey has five stops in the programme’s real weeks, and keeps «we do not file»', async () => {
    const { journey } = await import('@/content/fa/silk-road-home');
    expect(journey.steps.map((s) => s.title)).toEqual(['گفت‌وگوی رایگان', 'انتخاب مسیر', 'بسته‌ی پذیرش', 'تمرین مصاحبه', 'ارسال به نهاد ارزیاب']);
    expect(journey.steps.map((s) => s.when)).toEqual(['پیش از شروع', 'هفته‌ی ۱', 'هفته‌ی ۲ تا ۶', 'هفته‌ی ۷', 'هفته‌ی ۸']);
    expect(journey.steps[0].link?.href).toBe('/book-meeting');
    expect(journey.steps[1].link?.href).toBe('/which-path');
    expect(journey.lead).toContain('ما پرونده‌ی مهاجرتی ثبت نمی‌کنیم');
    expect(journey.cta.href).toBe('/mentorship');
    for (const s of journey.steps) {
      expect(s.bring.length, s.title).toBeGreaterThan(10);
      expect(s.get.length, s.title).toBeGreaterThan(10);
    }
  });

  it('the FAQ keeps the live six (start answer updated) and adds the three Iranian questions', async () => {
    const { homeFaqs } = await import('@/content/fa/silk-road-home');
    const { home } = await import('@/content/fa/home');
    expect(homeFaqs).toHaveLength(9);
    expect(homeFaqs.slice(0, 6).map((f) => f.q)).toEqual(home.faqs.map((f) => f.q));
    const start = homeFaqs.find((f) => f.q === 'از کجا شروع کنم؟')!;
    expect(start.a).not.toMatch(/هفت سؤال/);
    expect(start.a).toContain('نقشه‌ی مسیرها');
    expect(homeFaqs.filter((f) => f.more).map((f) => f.more!.href)).toEqual(['/canada-startup-visa']);
    // The Canada status link sits under the Canada question, not the biometrics answer (QA 14 Dec).
    expect(homeFaqs.find((f) => f.more)!.q).toBe('ویزای استارتاپ کانادا بسته شده؟');
    // The live page's copy is untouched.
    expect(home.faqs.find((f) => f.q === 'از کجا شروع کنم؟')!.a).toContain('هفت سؤال کوتاه');
  });

  it('channels: own mark each, route map on /which-path, booking on /book-meeting', async () => {
    const { channels } = await import('@/content/fa/silk-road-home');
    expect(channels.items.map((c) => c.icon)).toEqual(['telegram', 'phone', 'map', 'booking', 'webinar']);
    expect(channels.items[2]).toMatchObject({ title: 'نقشه‌ی مسیرها', cta: { label: 'باز کردن نقشه', href: '/which-path' } });
    expect(channels.items[3].cta.href).toBe('/book-meeting');
    expect(JSON.stringify(channels)).not.toMatch(/هفت سؤال، سه دقیقه/);
  });
});

describe('SrHome (v2 home)', () => {
  it('renders the journey, drops the method and Iranian blocks, and leaves Israel out of the atlas', async () => {
    const out = await homeHtml();
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out).toContain('ما دقیقاً چه کار می‌کنیم؟');
    expect(out).toContain('ارسال به نهاد ارزیاب');
    expect(out).not.toContain('هشت‌هفته‌ای');
    expect(out).toContain('نزدیک به ۳۰۰ تیم را نپذیرفته‌ایم');
    expect(out).not.toContain('منتورشیپ، نه مؤسسه');
    expect(out).not.toContain('مخصوص متقاضیان ایرانی');
    expect(out).not.toContain('چهار مسیر اصلی');
    expect(out).not.toContain('sr-atlas-panel-israel');
    expect(out).toContain('sr-atlas-panel-uk');
    expect(out).toContain('%2Ffa%2Fimg%2Fuk.webp');
    expect(out).toContain('%2Ffa%2Fimg%2Fusa.webp');
    expect(out).toContain('ارزیاب اول کسب‌وکار شما را می‌خواند، بعد فرم را.');
    expect(out).not.toContain('مهاجرت کاغذبازی نیست');
  });

  it('keeps every internal link the live page had, plus the new booking path', async () => {
    const out = await homeHtml();
    for (const href of ['/contact', '/which-path', '/mentorship', '/book-meeting', '/webinar', '/canada-startup-visa', '/faq', '/team', '/destinations'])
      expect(out, href).toContain(`href="${href}"`);
  });

  it('FAQPage JSON-LD lists exactly the visible questions', async () => {
    const { homeFaqs } = await import('@/content/fa/silk-road-home');
    const out = await homeHtml();
    const blocks = [...out.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faq = blocks.find((b) => b['@type'] === 'FAQPage');
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(homeFaqs.map((f) => f.q));
    expect(faq.mainEntity.map((q: { acceptedAnswer: { text: string } }) => q.acceptedAnswer.text)).toEqual(homeFaqs.map((f) => f.a));
    for (const f of homeFaqs) expect(out).toContain(f.q);
    expect(blocks.some((b) => b['@type'] === 'ProfessionalService' || JSON.stringify(b).includes('OfferCatalog'))).toBe(true);
  });

  it('team: real photos for Farjad, Hamid, Iman and Mohsen, monograms for the rest, no stock photo', async () => {
    const out = await homeHtml();
    for (const n of ['فرجاد', 'حمید', 'ایمان', 'محسن']) expect(out).toContain(`alt="عکس ${n}"`);
    expect(out).toContain('رهام');
    expect(out).toContain('منتور استارتاپ · مسیر اسپانیا');
    // Four photos only: Hadi, Meysam, Mohammad Ali and Raham have none.
    expect(out.match(/alt="عکس /g)).toHaveLength(4);
    expect(out).not.toContain('/fa/img/about.webp');
  });

  it('videos from the feed: most-viewed featured, real counts in Persian digits, two tabs, honest stat line', async () => {
    const { default: SrHome } = await import('@/components/silk-road/home/SrHome');
    const feed = [
      { id: 'aaaaaaaaaa1', title: 'ویدئوی تازه', published: '2026-12-08T02:24:59+00:00', views: 1494, short: false },
      { id: 'bbbbbbbbbb2', title: 'پربازدید', published: '2026-11-13T01:35:36+00:00', views: 11899, short: false },
      { id: 'cccccccccc3', title: 'سوم', published: '2026-11-12T07:37:07+00:00', views: 3732, short: false },
    ];
    const out = renderToStaticMarkup(React.createElement(SrHome, { articles: [], videos: feed }));
    const band = out.slice(out.indexOf('sr-videos-heading'));
    // Featured = most viewed, first after the heading block.
    expect(band.indexOf('پربازدید</h3>')).toBeGreaterThan(-1);
    expect(band).toContain('۱۱٬۸۹۹ بازدید');
    expect(band).toContain('۱٬۴۹۴ بازدید');
    expect(band).toContain('۳ ویدئوی اخیر کانال · روی هم ۱۷٬۱۲۵ بازدید');
    expect(band).toContain('role="tablist"');
    expect(band).toContain('تازه‌ترین');
    expect(band).not.toMatch(/مشترک|subscriber/i);
    expect(band).toContain('https://www.youtube.com/@FarjadTalks?sub_confirmation=1');
    expect(band).not.toContain('<iframe');
  });

  it('videos load lite: thumbnails only, no iframe until a click', async () => {
    const out = await homeHtml();
    expect(out).not.toContain('<iframe');
    expect(out).toContain('maxresdefault.jpg');
    expect(out).toContain('"@type":"VideoObject"');
    expect(out).toContain('https://www.youtube.com/@FarjadTalks');
  });
});

describe('closing band', () => {
  afterEach(() => {
    pathname = '/';
  });
  it('the home gets its own band (book a free session, Telegram); other pages keep the gold band', async () => {
    const { default: SrCtaBand } = await import('@/components/silk-road/SrCtaBand');
    pathname = '/';
    const home = renderToStaticMarkup(React.createElement(SrCtaBand));
    expect(home).toContain('sr-home-closing-title');
    expect(home).toContain('href="/book-meeting"');
    expect(home).toContain('href="https://t.me/startupvisamentor"');
    expect(home).not.toContain('sr-cta-band-title');
    pathname = '/europe/denmark';
    const other = renderToStaticMarkup(React.createElement(SrCtaBand));
    expect(other).toContain('sr-cta-band-title');
    expect(other).not.toContain('sr-home-closing-title');
  });
});

describe('/fa home route', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  it('v2 off is the live FaHome byte for byte', async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/page');
    const { default: FaHome } = await import('@/components/fa/FaHome');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const off = norm(renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'fa' }) })));
    expect(off).toBe(norm(renderToStaticMarkup(React.createElement(FaHome, { articles: [] }))));
    expect(off).toContain('منتورشیپ، نه مؤسسه');
    expect(off).toContain('مهاجرت کاغذبازی نیست');
  });
});

describe('the map wording on the v2 home', () => {
  it('describes /which-path as the route map, not seven questions', async () => {
    const { mapBand, heroMapNote } = await import('@/content/fa/silk-road-home');
    for (const s of [mapBand.eyebrow, mapBand.body, heroMapNote]) expect(s).not.toMatch(/هفت سؤال|۷ سؤال|۳ دقیقه/);
    expect(mapBand.body).toContain('نقشه');
    expect(heroMapNote).toContain('نقشه');
  });
});
