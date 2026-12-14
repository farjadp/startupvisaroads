// ============================================================================
// Component: components/silk-road/SrPageLayout.tsx
// Website v2 renderer for our own (non-guide) FaPage pages: /fa/mentorship
// now (spec 05 §3.2), /fa/about and /fa/faq later. Same inputs and the same
// three JSON-LD blocks as FaPageLayout; every live block keeps a place:
//
//  masthead (cinema; review date) → status notice → facts band → sections,
//  where one section may become the itinerary (its bullets are the stops),
//  the next one its document sheet (a real h2) and another a navy split band
//  → the gallery break with the live overlay line → FAQ → contact line →
//  videos → closing.
//
// Section ids stay s1…sN, the FAQ ids faq0-…, the live inline strings
// (facts caption, Telegram / WhatsApp line, gallery overlay, closing h2)
// are kept word for word.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Send, MessageCircle } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { faqJsonLd, breadcrumbJsonLd, faWebPageJsonLd, type FaPage, type FaStatus } from '@/lib/fa/content';
import { faDate, isoDate } from '@/lib/fa/format';
import { TELEGRAM_URL, CONTACT } from '@/content/fa/home';
import type { ItineraryStop } from '@/lib/silk-road/itinerary';
import { shortLabel, SR_ROUTE_THEME } from '@/lib/silk-road/guide';
import { RouteProvider } from '@/components/route/RouteProgress';
import SrMasthead from './SrMasthead';
import SrItinerary from './SrItinerary';
import SrSplitBand from './SrSplitBand';
import SrStatusNotice from './guide/SrStatusNotice';
import SrSectionNav from './guide/SrSectionNav';
import SrFactsBand from './guide/SrFactsBand';
import SrStop, { type StopMode } from './guide/SrStop';
import SrGuideFaq from './guide/SrGuideFaq';
import SrGuideTail from './guide/SrGuideTail';
import SrGuideClosing from './guide/SrGuideClosing';
import SrLatin from './guide/SrLatin';
import { SR_ROUTE_LABELS as LABELS } from './guide/route-labels';
import { SR_GREY_REMAP } from './guide/remap';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';
const MODE: StopMode = { check: null, manuscript: false };

/** The live gallery overlay line (FaPageLayout), kept verbatim. */
const GALLERY_LINE = 'ما وکیل مهاجرتی نیستیم — شما را برای پذیرش آماده می‌کنیم.';

export type PageItinerary = {
  /** 0-based: the section whose bullets are the stops. */
  section: number;
  /** 0-based: the section that becomes the sheet (heading = h2, body[0] = intro, bullets = items, callout under it). */
  sheet: number;
  stops: ItineraryStop[];
  kind: 'services' | 'mentorship';
};

export default function SrPageLayout({
  page,
  trail,
  status,
  itinerary,
  split,
  afterHero,
  beforeFaq,
}: {
  page: FaPage;
  trail: { name: string; path: string }[];
  /** A notice above the facts (page.status wins when set). */
  status?: FaStatus;
  itinerary?: PageItinerary;
  /** 0-based: the section rendered as the navy split band (body[0] | body[1…]). */
  split?: number;
  /** A band right under the masthead (19: the boundary card). */
  afterHero?: React.ReactNode;
  /** A band between the last section and the FAQ (19: the team teaser). */
  beforeFaq?: React.ReactNode;
}) {
  const notice = page.status ?? status;
  const gallery = page.gallery ?? [];
  const stops = [
    ...page.sections.map((s, i) => ({ id: `s${i + 1}`, label: shortLabel(s.heading) })),
    ...(page.faqs.length > 0 ? [{ id: 'faq', label: 'سؤالات متداول' }] : []),
  ];
  // The live layout put the gallery break before the second half of the sections.
  const mid = Math.min(3, Math.max(1, Math.floor(page.sections.length / 2)));
  const galleryAt = split !== undefined ? split + 1 : mid;

  const sectionNode = (i: number): React.ReactNode => {
    const s = page.sections[i];
    if (itinerary && i === itinerary.sheet) return null;
    if (itinerary && i === itinerary.section) {
      const sheet = page.sections[itinerary.sheet];
      return (
        <SrItinerary
          key={i}
          id={`s${i + 1}`}
          kind={itinerary.kind}
          heading={s.heading}
          headingId={`s${i + 1}-h`}
          intro={s.body[0]}
          stops={itinerary.stops}
          sheet={{
            id: `s${itinerary.sheet + 1}`,
            title: sheet.heading,
            titleAs: 'h2',
            titleId: `s${itinerary.sheet + 1}-h`,
            intro: sheet.body[0],
            items: sheet.bullets ?? [],
          }}
          afterSheet={
            sheet.callout ? (
              <aside className="mt-6 rounded-sr-panel bg-sr-mulberry-deep p-6 text-sr-parchment md:p-7">
                <p className="text-lg font-bold leading-[1.85] [text-wrap:pretty]">
                  <SrLatin text={sheet.callout} />
                </p>
              </aside>
            ) : undefined
          }
        />
      );
    }
    if (split !== undefined && i === split) {
      const [a, ...b] = s.body;
      return (
        <SrSplitBand
          key={i}
          id={`s${i + 1}`}
          heading={s.heading}
          headingId={`s${i + 1}-h`}
          columns={[{ body: [a] }, { body: b }]}
        />
      );
    }
    return <SrStop key={i} s={s} i={i} total={page.sections.length} mode={MODE} pagePath={page.path} />;
  };

  return (
    <article data-sr-guide="" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)] ${SR_GREY_REMAP}`}>
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(page.faqs), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />
      <RouteProvider stops={stops} theme={SR_ROUTE_THEME} labels={LABELS}>
        <SrMasthead
          variant="cinema"
          crumbs={[{ label: 'خانه', href: '/' }, ...trail.map((t) => (t.path === page.path ? { label: t.name } : { label: t.name, href: t.path }))]}
          titleId="page-heading"
          eyebrow={page.hero.eyebrow}
          title={page.hero.headline}
          sub={page.hero.sub}
          image={page.image ? { key: page.image, alt: page.imageAlt ?? '' } : undefined}
          actions={{ primary: page.hero.cta }}
          meta={
            <p className="border-t border-white/[0.18] pt-3 text-xs text-white/70">
              آخرین بازبینی: <time dateTime={isoDate(page.updated)}>{faDate(page.updated)}</time>
            </p>
          }
        />

        {afterHero}

        {notice && <SrStatusNotice status={notice} />}

        <SrSectionNav />

        {page.facts && (
          <>
            {/* The live page's heading for this band (FactsPanel), kept for heading parity. */}
            <h2 className="sr-only">اعداد کلیدی این مسیر</h2>
            <SrFactsBand facts={page.facts} visual={false} />
            <div className="bg-sr-blush px-5 pb-6 md:px-8 lg:px-[5.5%]">
              <p className="mx-auto max-w-sr-programme text-xs leading-[1.85] text-sr-ink-muted">
                ارقام به تاریخ بازبینی این صفحه است و مرجع رسمی هر برنامه ممکن است آن‌ها را تغییر دهد.
              </p>
            </div>
          </>
        )}

        {page.sections.map((_, i) => (
          <React.Fragment key={i}>
            {gallery[0] && i === galleryAt && (
              <figure className="relative bg-sr-mulberry-deep">
                <div className="relative mx-auto aspect-[4/3] max-w-sr-programme overflow-hidden md:aspect-[21/9]">
                  <Image
                    src={`/fa/img/${gallery[0].src}.webp`}
                    alt={gallery[0].alt}
                    fill
                    sizes="(min-width: 1280px) 1280px, 100vw"
                    className="object-cover opacity-80"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sr-mulberry-deep to-transparent p-6 md:p-10">
                    <p className="max-w-[28ch] text-xl font-black leading-snug text-white [text-wrap:balance] md:text-3xl">{GALLERY_LINE}</p>
                    {gallery[0].caption && <p className="mt-2 text-sm text-white/80">{gallery[0].caption}</p>}
                  </figcaption>
                </div>
              </figure>
            )}
            {sectionNode(i)}
          </React.Fragment>
        ))}

        {beforeFaq}

        <SrGuideFaq page={page} visual={false} idPrefix={(gi: number) => `faq${gi}`} questionLevel="h3" />

        <div className="border-b border-sr-line-light bg-white px-5 py-6 md:px-8 lg:px-[5.5%]">
          <div className="mx-auto flex max-w-sr-programme flex-col gap-2 text-sm sm:flex-row sm:items-center sm:gap-6">
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 rounded-sm font-bold text-sr-mulberry hover:underline ${focusNavy}`}>
              <Send aria-hidden="true" className="h-4 w-4" /> سؤال دارید؟ در تلگرام بپرسید
            </a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 rounded-sm text-sr-ink-muted hover:text-sr-mulberry ${focusNavy}`}>
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              <span dir="ltr">{CONTACT.whatsappNumber}</span>
            </a>
          </div>
        </div>

        <SrGuideTail page={page} />

        <SrGuideClosing closing={page.closing} />
      </RouteProvider>
    </article>
  );
}
