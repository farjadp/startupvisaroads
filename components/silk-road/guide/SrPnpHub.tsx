// ============================================================================
// Component: components/silk-road/guide/SrPnpHub.tsx
// /fa/pnp in website v2 (C04 Silk Road), template 02 (country overview,
// spec design/silk-road/specs/02-country-overview.md). Every block of the
// live FaPnpHub, in its order, ids and words, redrawn in Silk:
//   hero (photo, the h1 with «از راه استان‌ها» in saffron, three numbers)
//   → «به زبان ساده» → live status board + net-worth gate (restyled through
//   a scoped class remap) → #provinces as the route accordion with a preview
//   card → «نمی‌دانید کدام استان؟» → #compare table → photo band →
//   #service steps → #route steps → #others → #related → #faq → #sources →
//   photo closing.
// SEO: the same four JSON-LD blocks (WebPage, FAQ, ItemList, Breadcrumb),
// one h1, the live h2/h3 order, every link and sentence. FAQ ids «pnp».
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowLeft, Send } from 'lucide-react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { faqJsonLd, breadcrumbJsonLd, faWebPageJsonLd } from '@/lib/fa/content';
import { faDate, isoDate } from '@/lib/fa/format';
import { TELEGRAM_URL } from '@/content/fa/home';
import { page, provinces, otherProvinces, route, service, related, summary, CHECKED } from '@/content/fa/pnp';
import { programmeLabels } from '@/content/fa/silk-road-labels';
import srTokens from '@/design/silk-road/tokens.json';
import { itemListJsonLd } from '@/components/fa/FaPnpHub';
import CountUp from '@/components/fa/motion/CountUp';
import Faq from '@/components/fa/motion/Faq';
import Flag from '@/components/fa/Flag';
import PnpStatusBoard from '@/components/pnp/PnpStatusBoard';
import NetWorthGate from '@/components/pnp/NetWorthGate';
import SrRouteAccordion, { type SrRoute } from './SrRouteAccordion';
import SrOtherDestinations from './SrOtherDestinations';
import { SR_GREY_REMAP } from './remap';

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const faNum = (n: number) => String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
const openCount = provinces.filter((p) => p.open).length;
const wrap = 'mx-auto w-full max-w-sr-programme px-5 md:px-8 lg:px-[5.5%]';
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';
const gold =
  'group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-sr-saffron px-[26px] py-2.5 text-[15px] font-black text-sr-mulberry-deep transition-[transform,background-color] duration-200 hover:bg-sr-saffron-soft motion-safe:hover:-translate-y-0.5';
const ghost =
  'group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white/[0.48] px-[22px] py-2.5 text-sm font-extrabold text-white transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron';

/**
 * The live status board and net-worth gate are shared with v2-off pages and
 * drawn in the ink palette; here their ink, lime and grey classes resolve to
 * Silk, and the uppercase / wide tracking (wrong on Persian) is undone.
 */
const PNP_REMAP = [
  String.raw`[&_.bg-\[\#1a1a1a\]]:bg-sr-mulberry-deep`,
  String.raw`[&_.text-\[\#CCFF00\]]:text-sr-saffron`,
  String.raw`[&_.bg-\[\#CCFF00\]]:bg-sr-saffron`,
  String.raw`[&_.bg-\[\#CCFF00\]\/40]:bg-sr-saffron/[0.16]`,
  String.raw`[&_.text-\[\#1a1a1a\]]:text-sr-mulberry`,
  String.raw`[&_.text-\[\#1a1a1a\]\/70]:text-sr-mulberry-ink`,
  String.raw`[&_.border-\[\#1a1a1a\]]:border-sr-mulberry`,
  String.raw`[&_.bg-\[\#F2F0E9\]]:bg-sr-blush`,
  String.raw`[&_.accent-\[\#1a1a1a\]]:accent-sr-mulberry`,
  '[&_.uppercase]:normal-case [&_.tracking-widest]:tracking-normal [&_.tracking-wider]:tracking-normal',
  '[&_.font-estedad]:font-sr [&_.font-serif]:font-sr',
].join(' ');

/** /en/ paths and absolute URLs are plain anchors; the rest stay in /fa (as live). */
function SmartLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <span className="sr-only"> {programmeLabels.newWindow}</span>
      </a>
    );
  }
  if (href.startsWith('/en/')) {
    return (
      <a href={href} hrefLang="en" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function Head({ id, title, lead, dark = false }: { id: string; title: string; lead?: React.ReactNode; dark?: boolean }) {
  return (
    <div id={id} className="mb-10 scroll-mt-40">
      <span aria-hidden="true" className="mb-5 block h-[3px] w-12 origin-right rounded-full bg-sr-saffron motion-safe:animate-sr-route-x" />
      <h2 className={`max-w-[24ch] text-[clamp(28px,3.6vw,44px)] font-black leading-[1.3] [text-wrap:balance] ${dark ? 'text-white' : 'text-sr-mulberry'}`}>{title}</h2>
      {lead && <p className={`mt-4 max-w-[64ch] text-base leading-[1.95] ${dark ? 'text-white/[0.82]' : 'text-sr-mulberry-ink'}`}>{lead}</p>}
    </div>
  );
}

export default function SrPnpHub() {
  const trail = [{ name: 'برنامه‌های استانی', path: page.path }];
  const [band, closingShot] = page.gallery ?? [];
  const accent = 'از راه استان‌ها';
  const at = page.hero.headline.lastIndexOf(accent);
  const routes: SrRoute[] = provinces.map((p) => ({
    key: p.href.split('/').pop() ?? p.name,
    title: p.name,
    note: p.tagline,
    sub: p.stream,
    href: p.href,
    // The paper tab: the stream's capitalised code (BC PNP, AAIP, MPNP …), not its full name.
    code: (p.stream.match(/\b[A-Z]{2,}\b/g) ?? []).slice(0, 2).join(' ') || null,
    badge: p.badge ?? (p.open ? 'پذیرش فعال' : 'بدون دعوت در ۲۰۲۶'),
    image: { src: `/fa/img/${p.image}.webp`, alt: p.imageAlt },
    meta: [
      { label: 'حداقل دارایی خالص', value: p.netWorth },
      { label: 'حداقل سرمایه‌گذاری', value: p.investment },
      { label: 'زبان', value: p.language },
    ],
    cta: p.guide === 'fa' ? `راهنمای کارآفرینی ${p.name}` : `راهنمای انگلیسی ${p.name}`,
  }));

  return (
    <article data-sr-guide="" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)] ${SR_GREY_REMAP}`}>
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(page.faqs), itemListJsonLd(), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />

      {/* HERO */}
      <header data-sr-overhero="" className="relative isolate -mt-20 flex min-h-[600px] flex-col overflow-hidden bg-sr-mulberry-deep pt-20 text-sr-parchment lg:min-h-[640px]">
        {page.image && (
          <Image src={`/fa/img/${page.image}.webp`} alt={page.imageAlt ?? ''} fill priority sizes="100vw" className="-z-10 object-cover motion-safe:animate-sr-zoom" />
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-l from-sr-mulberry-deep/95 via-sr-mulberry-deep/70 to-sr-mulberry-deep/30" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-sr-mulberry-deep via-sr-mulberry-deep/60 to-transparent" />

        <div className={`${wrap} flex flex-1 flex-col`}>
          <nav aria-label="breadcrumb" className="pt-6 text-[13px] font-bold text-sr-saffron-soft">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className={`rounded-sm hover:text-white hover:underline ${focusGold}`}>
                  خانه
                </Link>
              </li>
              <li aria-hidden="true" className="opacity-55">
                /
              </li>
              <li>
                <span aria-current="page" className="text-white">
                  برنامه‌های استانی
                </span>
              </li>
            </ol>
          </nav>

          <div className="mt-auto max-w-[62ch] pb-8 pt-12">
            <p className="inline-flex items-center gap-2 rounded-full border border-sr-saffron/45 bg-white/[0.06] px-3 py-1 text-xs font-bold text-white">
              <Flag code="ca" className="h-[13px] w-auto shrink-0" />
              {page.hero.eyebrow}
            </p>
            <h1 className="mt-5 max-w-[16ch] overflow-hidden pb-[0.08em] text-[clamp(36px,5vw,64px)] font-black leading-[1.18] text-white [text-wrap:balance]">
              <span className="block motion-safe:animate-sr-rise">
                {at > 0 ? (
                  <>
                    {page.hero.headline.slice(0, at)}
                    <span className="text-sr-saffron">{accent}</span>
                    {page.hero.headline.slice(at + accent.length)}
                  </>
                ) : (
                  page.hero.headline
                )}
              </span>
            </h1>
            <p className="mt-6 max-w-[56ch] text-base leading-[1.95] text-white/[0.88] md:text-lg">{page.hero.sub}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={page.hero.cta.href} className={`${gold} ${focusGold}`}>
                {page.hero.cta.label}
                <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" />
              </Link>
              <a href="#provinces" className={`${ghost} ${focusGold}`}>
                مقایسه‌ی استان‌ها
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Snapshot: three numbers a reader can quote; the wide cell is the one that changes. */}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-sr-card border border-white/15 bg-white/15 md:grid-cols-[1.4fr_1fr_1fr]">
            <div className="col-span-2 bg-sr-mulberry-deep/80 p-4 backdrop-blur-sm md:col-span-1 md:order-2">
              <dt className="text-xs font-bold text-sr-saffron-soft">پذیرش فعال کارآفرین</dt>
              <dd className="mt-1 text-2xl font-black text-white md:text-4xl">
                <CountUp text={`${faNum(openCount)} استان`} />
              </dd>
            </div>
            <div className="bg-sr-mulberry-deep/80 p-4 backdrop-blur-sm md:order-1">
              <dt className="text-xs font-bold text-white/[0.78]">استان‌های تخصص ما</dt>
              <dd className="mt-1 text-2xl font-black text-white md:text-4xl">
                <CountUp text={faNum(provinces.length)} />
              </dd>
            </div>
            <div className="bg-sr-mulberry-deep/80 p-4 backdrop-blur-sm md:order-3">
              <dt className="text-xs font-bold text-white/[0.78]">کمترین دارایی خالص</dt>
              <dd className="mt-1 text-2xl font-black text-white md:text-4xl">
                <CountUp text="۳۰۰٬۰۰۰ دلار" />
              </dd>
            </div>
          </dl>
          <p className="py-4 text-xs text-white/[0.72]">
            آخرین بازبینی با منابع رسمی: <time dateTime={isoDate(page.updated)}>{faDate(page.updated)}</time>
          </p>
        </div>
      </header>

      {/* SUMMARY */}
      <section aria-labelledby="summary-h" className="bg-white py-16 md:py-[72px]">
        <div className={`${wrap} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <span aria-hidden="true" className="mb-5 block h-[3px] w-12 rounded-full bg-sr-saffron" />
            <h2 id="summary-h" className="text-[clamp(28px,3.4vw,40px)] font-black leading-[1.3] text-sr-mulberry">
              به زبان ساده
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="border-s-[3px] border-sr-saffron ps-5 text-lg font-bold leading-[1.9] text-sr-mulberry md:text-xl">{summary.answer}</p>
            <ul className="mt-8 space-y-4 text-base leading-[1.95] text-sr-mulberry-ink">
              {summary.points.map((pt) => (
                <li key={pt} className="flex gap-4">
                  <span aria-hidden="true" className="mt-[0.9em] h-1.5 w-1.5 shrink-0 rounded-full bg-sr-saffron" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Live status board and net-worth gate, unchanged in content. */}
      {/* Inside the page's own column (wrap): drawn full-bleed, they stretched edge to edge on wide screens. */}
      <div className={`${PNP_REMAP} bg-sr-blush`}>
        <div className={`${wrap} [&>section]:px-0 [&>section:first-child]:border-t-0`}>
          <PnpStatusBoard lang="fa" />
          <NetWorthGate lang="fa" fill={srTokens.color.saffron.$value} />
        </div>
      </div>

      {/* PROVINCES */}
      <section className="bg-sr-blush py-16 md:py-[72px]">
        <div className={wrap}>
          <Head
            id="provinces"
            title="شش استانی که با آن‌ها کار می‌کنیم"
            lead="هر استان مسیر کارآفرینی خودش را دارد، با آستانه، روش انتخاب و زمان متفاوت. روی هر استان بزنید تا راهنمای کاملش را ببینید."
          />
          <SrRouteAccordion routes={routes} idBase="provinces" />
          <Link
            href="/which-path"
            className={`group mt-6 flex flex-col gap-2 rounded-sr-panel bg-sr-mulberry-deep p-6 text-white transition-colors duration-300 hover:bg-sr-mulberry md:flex-row md:items-center md:justify-between md:p-8 ${focusNavy}`}
          >
            <span>
              <span className="block text-2xl font-black">نمی‌دانید کدام استان؟</span>
              <span className="mt-2 block text-sm leading-[1.9] text-white/[0.82]">در چند دقیقه ببینید دارایی، سابقه و زبان شما با کدام مسیر می‌خواند.</span>
            </span>
            <span className="inline-flex min-h-11 items-center gap-2 font-extrabold text-sr-saffron">
              ارزیابی رایگان <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform motion-safe:group-hover:-translate-x-1" />
            </span>
          </Link>
          <SrOtherDestinations className="mt-6" />
        </div>
      </section>

      {/* COMPARISON */}
      <section className="bg-white py-16 md:py-[72px]">
        <div className={wrap}>
          <Head
            id="compare"
            title="مقایسه‌ی شرایط در یک نگاه"
            lead={
              <>
                همه‌ی ارقام از صفحه‌های رسمی خود استان است و در <time dateTime={CHECKED}>{faDate(CHECKED)}</time> بازبینی شده. مبالغ به دلار کانادا است؛ استان‌ها آستانه‌ها را بی‌اعلام تغییر می‌دهند.
              </>
            }
          />
          <div tabIndex={0} role="region" aria-label="مقایسه‌ی شرایط در یک نگاه" className={`overflow-x-auto rounded-sr-panel border border-sr-line-light ${focusNavy}`}>
            <table className="w-full min-w-[860px] text-start text-sm">
              <caption className="sr-only">مقایسه‌ی مسیرهای کارآفرینی استانی بریتیش کلمبیا، آلبرتا، منیتوبا، نوااسکوشیا، نیوبرانزویک و جزیره‌ی پرنس ادوارد در نوامبر ۲۰۲۶</caption>
              <thead className="bg-sr-mulberry-deep text-white">
                <tr>
                  {['استان', 'وضعیت (نوامبر ۲۰۲۶)', 'حداقل دارایی خالص', 'حداقل سرمایه‌گذاری', 'زبان', 'پیش از نامزدی'].map((h, i) => (
                    <th key={h} scope="col" className={`p-4 text-start font-bold ${i === 0 ? 'max-md:sticky max-md:start-0 max-md:z-[1] max-md:bg-sr-mulberry-deep' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {provinces.map((p) => (
                  <tr key={p.href} className="border-t border-sr-line-light bg-white align-top transition-colors odd:bg-sr-blush-tint md:hover:bg-sr-saffron/10">
                    {/* Below md the province column stays put while the figures scroll under it. */}
                    <th scope="row" className="p-4 text-start font-normal max-md:sticky max-md:start-0 max-md:z-[1] max-md:min-w-[9.5rem] max-md:bg-inherit max-md:shadow-[inset_-1px_0_0_theme(colors.sr.line-light)]">
                      <SmartLink href={p.href} className={`rounded-sm text-base font-black text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry ${focusNavy}`}>
                        {p.name}
                      </SmartLink>
                      <span dir="ltr" className="mt-1 block text-end text-xs text-sr-ink-muted">
                        {p.stream}
                      </span>
                    </th>
                    <td className={`p-4 leading-relaxed ${p.open ? 'text-sr-mulberry-ink' : 'font-bold text-sr-mulberry'}`}>
                      {!p.open && <span aria-hidden="true" className="me-1.5 inline-block h-2 w-2 rounded-full bg-sr-mulberry align-middle" />}
                      {p.status}
                    </td>
                    <td className="p-4 leading-relaxed">{p.netWorth}</td>
                    <td className="p-4 leading-relaxed">{p.investment}</td>
                    <td className="p-4 leading-relaxed" dir="ltr">
                      {p.language}
                    </td>
                    <td className="p-4 leading-relaxed">{p.beforeNomination}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* BAND */}
      {band && (
        <figure className="relative m-0 flex min-h-[320px] items-end overflow-hidden bg-sr-mulberry-deep text-white md:min-h-[420px]">
          <Image src={`/fa/img/${band.src}.webp`} alt={band.alt} fill sizes="100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-sr-mulberry-deep/20 via-sr-mulberry-deep/60 to-sr-mulberry-deep/95" />
          <figcaption className={`${wrap} relative py-10 md:py-14`}>
            <p className="max-w-[24ch] text-2xl font-black leading-[1.5] md:text-4xl md:leading-[1.45]">ما وکیل مهاجرتی نیستیم — شما و کسب‌وکارتان را برای پذیرش استان آماده می‌کنیم.</p>
            {band.caption && <p className="mt-4 text-sm text-white/[0.78]">{band.caption}</p>}
          </figcaption>
        </figure>
      )}

      {/* SERVICE */}
      <section className="bg-sr-mulberry-deep py-16 text-white md:py-[72px]">
        <div className={wrap}>
          <Head
            id="service"
            dark
            title="کار ما در مسیر کارآفرینی استانی"
            lead="ما پرونده ثبت نمی‌کنیم؛ کار ما پیش از ثبت است. ثبت را خودتان یا مشاور رسمی دارای مجوز انجام می‌دهد، با پرونده‌ای که از قبل آماده است."
          />
          <ol className="relative m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
            {/* The dotted thread between the three steps, drawn once (md+). */}
            <span aria-hidden="true" className="absolute start-[16.667%] end-[16.667%] top-7 hidden origin-right border-t-2 border-dotted border-sr-saffron/70 motion-safe:animate-sr-route-x md:block" />
            {service.map((s, i) => (
              <li key={s.title} className="relative rounded-sr-card border border-white/15 bg-white/[0.04] p-6 md:p-7">
                <span aria-hidden="true" className="relative mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full border-2 border-sr-saffron bg-sr-mulberry-deep text-xl font-black text-sr-saffron md:mx-0">
                  {faNum(i + 1)}
                </span>
                <h3 className="text-xl font-black">{s.title}</h3>
                <p className="mt-3 leading-[1.9] text-white/[0.82]">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/mentorship" className={`${gold} ${focusGold}`}>
              برنامه‌ی منتورشیپ
              <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform motion-safe:group-hover:-translate-x-0.5" />
            </Link>
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className={`${ghost} ${focusGold}`}>
              سؤال در تلگرام <Send aria-hidden="true" className="h-4 w-4" />
              <span className="sr-only"> {programmeLabels.newWindow}</span>
            </a>
          </div>
        </div>
      </section>

      {/* ROUTE */}
      <section className="bg-sr-blush py-16 md:py-[72px]">
        <div className={`${wrap} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Head
                id="route"
                title="مسیر، از امروز تا اقامت دائم"
                lead="ترتیب کلی در هر شش استان یکی است: اول مجوز کار، بعد اداره‌ی واقعی کسب‌وکار، بعد نامزدی. جزئیات هر استان در راهنمای خودش است."
              />
            </div>
          </div>
          <ol className="relative m-0 list-none space-y-4 p-0 lg:col-span-7">
            <span aria-hidden="true" className="absolute bottom-6 start-[27px] top-6 border-s-2 border-dotted border-sr-saffron/70" />
            {route.map((s, i) => (
              <li key={s.title} className="relative flex gap-5">
                <span aria-hidden="true" className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-sr-saffron bg-white text-lg font-black text-sr-mulberry">
                  {faNum(i + 1)}
                </span>
                <div className="flex-1 rounded-sr-card border border-sr-line-light bg-white p-5 shadow-sr-paper">
                  <h3 className="text-lg font-black leading-[1.6] text-sr-mulberry">{s.title}</h3>
                  {s.body && <p className="mt-2 leading-[1.9] text-sr-mulberry-ink">{s.body}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* OTHER PROVINCES + RELATED */}
      <section className="bg-white py-16 md:py-[72px]">
        <div className={`${wrap} space-y-16`}>
          <div>
            <Head id="others" title="استان‌های دیگر کانادا" lead="بقیه‌ی استان‌ها و سرزمین‌ها: برخی باز اما کوچک، برخی بسته. برای هر کدام وضعیت امروز را آورده‌ایم؛ هر جا راهنمای انگلیسی داریم، پیوندش هست." />
            <ul className="m-0 list-none divide-y divide-sr-line-light rounded-sr-panel border border-sr-line-light p-0">
              {otherProvinces.map((o) => (
                <li key={o.name} className="m-0">
                  {o.href ? (
                    <SmartLink href={o.href} className={`group flex min-h-14 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-sr-blush-tint ${focusNavy}`}>
                      <span className="text-base font-black text-sr-mulberry">{o.name}</span>
                      <span className="flex items-center gap-2 text-sm text-sr-ink-muted">
                        {o.note} <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:-translate-x-1" />
                      </span>
                    </SmartLink>
                  ) : (
                    <div className="flex min-h-14 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4">
                      <span className="text-base font-black text-sr-mulberry">{o.name}</span>
                      <span className="text-sm text-sr-ink-muted">{o.note}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Head id="related" title="صفحه‌های مرتبط" />
            <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.href} className="m-0">
                  <SmartLink
                    href={r.href}
                    className={`group flex h-full flex-col rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-5 transition-[border-color,transform] duration-200 hover:border-sr-saffron motion-safe:hover:-translate-y-0.5 ${focusNavy}`}
                  >
                    <span className="flex items-center justify-between gap-4 text-base font-black text-sr-mulberry">
                      {r.label}
                      <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:-translate-x-1" />
                    </span>
                    <span className="mt-2 text-sm leading-relaxed text-sr-ink-muted">{r.note}</span>
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-sr-blush py-16 md:py-[72px]">
        <div className={`${wrap} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <Head id="faq" title="سؤالات متداول" />
          </div>
          <div className="lg:col-span-8">
            <Faq items={page.faqs} idPrefix="pnp" variant="silk" headingLevel="h3" />
          </div>
        </div>
      </section>

      {/* SOURCES */}
      {page.sources && (
        <section id="sources" aria-labelledby="pnp-sources-h" className="scroll-mt-40 border-t border-sr-line-light bg-sr-blush py-14">
          <div className={wrap}>
            <h2 id="pnp-sources-h" className="text-[clamp(24px,3vw,34px)] font-black text-sr-mulberry">
              منابع رسمی
            </h2>
            <p className="mb-6 mt-2 max-w-[68ch] text-sm leading-[1.9] text-sr-mulberry-ink">
              ارقام این صفحه در <time dateTime={isoDate(page.updated)}>{faDate(page.updated)}</time> با این صفحه‌ها تطبیق داده شده است. پیش از هر تصمیم، منبع را خودتان ببینید.
            </p>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-2 p-0 md:grid-cols-2" dir="ltr">
              {page.sources.map((s) => (
                <li key={s.url} className="text-start text-sm">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center break-words rounded-sm text-sr-mulberry underline decoration-sr-saffron underline-offset-4 hover:decoration-sr-mulberry ${focusNavy}`}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-sr-mulberry-deep text-white">
        {closingShot && (
          <div className="absolute inset-0 -z-10">
            <Image src={`/fa/img/${closingShot.src}.webp`} alt={closingShot.alt} fill sizes="100vw" className="object-cover opacity-45" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-l from-sr-mulberry-deep via-sr-mulberry-deep/75 to-sr-mulberry-deep/35" />
          </div>
        )}
        <div className={`${wrap} py-20 md:py-28`}>
          <h2 className="mb-10 max-w-[18ch] text-[clamp(32px,4.6vw,56px)] font-black leading-[1.25] [text-wrap:balance]">کدام استان برای پرونده‌ی شما منطقی است؟</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {page.closing.map((c, i) => (
              <SmartLink key={c.href} href={c.href} className={`${i === 0 ? gold : ghost} ${focusGold}`}>
                {c.label}
                {/^https?:/.test(c.href) ? <Send aria-hidden="true" className="h-4 w-4" /> : <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform motion-safe:group-hover:-translate-x-0.5" />}
              </SmartLink>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
