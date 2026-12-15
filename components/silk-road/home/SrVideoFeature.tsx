'use client';

// ============================================================================
// Component: components/silk-road/home/SrVideoFeature.tsx
// «از یوتیوب فرجاد» on the v2 home (Farjad's review, 14 Dec 2026, second
// pass): the channel's recent long-form videos from its RSS feed
// (lib/silk-road/youtube-feed.ts, read on the server every 6 h).
//
//   · Featured: the most-viewed of the recent videos, large, with its title,
//     view count, date, the stat line and the subscribe button.
//   · Below: six cards, one 16:9 ratio, under two tabs, «تازه‌ترین» and
//     «پربازدیدترین». Both panels are in the HTML; the hidden one is `hidden`.
//   · Stat line: how many recent videos the feed listed and the sum of their
//     views, said as exactly that. No subscriber count: the feed has none.
//   · Fallback (feed unreadable): the hand-kept list in content/fa/videos.ts
//     with its rounded floors, no tabs and no stat line.
//
// Lite: each video is a thumbnail facade (a real button); the nocookie
// iframe loads only on click, in the same 16:9 box, so nothing moves.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpLeft, Play } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import { CHANNEL_URL, thumb, thumbMax, videoJsonLd, viewsLabel, type Video } from '@/content/fa/videos';
import { latestFirst, mostViewedFirst, totalViews, type FeedVideo } from '@/lib/silk-road/youtube-feed';
import { faDate, formatNumeral, isoDate, toPersianDigits } from '@/lib/fa/format';

export type VideoLabels = {
  heading: string;
  intro?: string;
  channel: string;
  play: string;
  subscribe: string;
  latest: string;
  popular: string;
  tabsLabel: string;
  /** «{n} ویدئوی اخیر کانال · {views} بازدید» */
  stat: string;
  views: string;
};

type Item = { id: string; title: string; published?: string; viewsText: string | null };

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';
const CARDS = 6;

const fromFeed = (v: FeedVideo, labels: VideoLabels): Item => ({
  id: v.id,
  title: v.title,
  published: v.published || undefined,
  viewsText: v.views === null ? null : `${formatNumeral(v.views, '٬')} ${labels.views}`,
});
const fromStatic = (v: Video): Item => ({ id: v.id, title: v.title, published: v.published, viewsText: viewsLabel(v) });
const asVideo = (i: Item): Video => ({ id: i.id, title: i.title, tags: [], published: i.published });

function Facade({ item, large, playLabel }: { item: Item; large: boolean; playLabel: string }) {
  const [playing, setPlaying] = useState(false);
  // Not every video has the 1280px thumbnail: fall back to the 480px one.
  const [src, setSrc] = useState(large ? thumbMax(item.id) : thumb(item.id));
  // The play button unmounts on click; hand focus to the player so it never falls back to <body>.
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);
  return (
    <div className={`group relative aspect-video overflow-hidden bg-sr-mulberry-deep ${large ? 'rounded-2xl' : 'rounded-xl'}`}>
      {playing ? (
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0&hl=fa`}
          title={item.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`${playLabel}: ${item.title}`} className={`absolute inset-0 h-full w-full ${focusNavy} focus-visible:-outline-offset-4`}>
          <Image
            src={src}
            onError={() => setSrc(thumb(item.id))}
            alt=""
            fill
            sizes={large ? '(min-width: 1024px) 700px, 100vw' : '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw'}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.03]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-sr-mulberry-deep/70 via-transparent to-transparent" />
          {/* Play mark: the triangle does not mirror in RTL; a physical 2px nudge right centres it optically. */}
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sr-saffron text-sr-mulberry-deep shadow-sr-popover ring-8 ring-sr-saffron/25 transition-transform duration-200 motion-safe:group-hover:scale-110 ${large ? 'size-20' : 'size-12'}`}
          >
            <Play className={`${large ? 'h-8 w-8' : 'h-5 w-5'} translate-x-0.5 fill-current`} />
          </span>
        </button>
      )}
    </div>
  );
}

function Meta({ item }: { item: Item }) {
  if (!item.published && !item.viewsText) return null;
  return (
    <p className="mt-1.5 flex flex-wrap gap-x-3 text-[13px] text-sr-ink-muted">
      {item.viewsText && <span className="font-bold text-sr-mulberry-ink">{item.viewsText}</span>}
      {item.published && <time dateTime={isoDate(item.published)}>{faDate(item.published)}</time>}
    </p>
  );
}

function Card({ item, playLabel }: { item: Item; playLabel: string }) {
  return (
    <figure className="flex flex-col">
      <Facade item={item} large={false} playLabel={playLabel} />
      <figcaption className="mt-3">
        <span className="line-clamp-2 text-[15px] font-black leading-[1.7] text-sr-mulberry">{item.title}</span>
        <Meta item={item} />
      </figcaption>
    </figure>
  );
}

export default function SrVideoFeature({ feed, fallback = [], labels }: { feed?: FeedVideo[] | null; fallback?: Video[]; labels: VideoLabels }) {
  const [tab, setTab] = useState<'latest' | 'popular'>('latest');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const live = Array.isArray(feed) && feed.length > 0;
  const featured: Item | null = live ? fromFeed(mostViewedFirst(feed)[0], labels) : fallback[0] ? fromStatic(fallback[0]) : null;
  if (!featured) return null;
  const without = (list: FeedVideo[]) =>
    list
      .filter((v) => v.id !== featured.id)
      .slice(0, CARDS)
      .map((v) => fromFeed(v, labels));
  const panels = live ? { latest: without(latestFirst(feed)), popular: without(mostViewedFirst(feed)) } : null;
  const staticRest = live ? [] : fallback.slice(1).map(fromStatic);
  const shown = [featured, ...(panels ? [...panels.latest, ...panels.popular] : staticRest)].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i);
  const stat = live ? labels.stat.replace('{n}', toPersianDigits(feed.length)).replace('{views}', formatNumeral(totalViews(feed), '٬')) : null;
  const subscribeHref = `${CHANNEL_URL}?sub_confirmation=1`;

  const onTabKey = (e: React.KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const to = e.key === 'Home' ? 'latest' : e.key === 'End' ? 'popular' : tab === 'latest' ? 'popular' : 'latest';
    setTab(to);
    tabs.current[to === 'latest' ? 0 : 1]?.focus();
  };

  return (
    <section aria-labelledby="sr-videos-heading" className="bg-sr-parchment px-[5.5%] py-[84px] text-sr-mulberry">
      <JsonLd data={videoJsonLd(shown.map(asVideo))} />
      <div className="mx-auto max-w-[1180px]">
        <Reveal className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 id="sr-videos-heading" className="text-[clamp(28px,3.2vw,42px)] font-black leading-[1.3]">
              {labels.heading}
            </h2>
            {labels.intro && <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.85] text-sr-mulberry-ink">{labels.intro}</p>}
          </div>
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`group inline-flex min-h-11 shrink-0 items-center gap-2 self-start border-b border-sr-mulberry text-sm font-extrabold transition-colors duration-200 hover:border-sr-saffron md:self-auto ${focusNavy}`}
          >
            <bdi>{labels.channel}</bdi>
            <ArrowUpLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </a>
        </Reveal>

        {/* Featured: the most-viewed recent video, and the channel beside it. */}
        <Reveal className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          <Facade item={featured} large playLabel={labels.play} />
          <div className="flex flex-col gap-3">
            {live && <p className="w-fit rounded-full border border-sr-mulberry/20 px-3 py-0.5 text-xs font-extrabold text-sr-mulberry-ink">{labels.popular}</p>}
            <h3 className="text-[clamp(20px,2vw,26px)] font-black leading-[1.55] [text-wrap:balance]">{featured.title}</h3>
            <Meta item={featured} />
            {stat && <p className="mt-2 border-t border-sr-mulberry/15 pt-4 text-sm font-bold text-sr-mulberry-ink">{stat}</p>}
            <a
              href={subscribeHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 inline-flex min-h-12 w-fit items-center gap-2.5 rounded-full bg-sr-mulberry px-6 text-sm font-black text-sr-parchment transition-colors duration-200 hover:bg-sr-mulberry-deep ${focusNavy}`}
            >
              <Play aria-hidden="true" className="h-4 w-4 translate-x-px fill-sr-saffron text-sr-saffron" />
              <bdi>{labels.subscribe}</bdi>
            </a>
          </div>
        </Reveal>

        {panels ? (
          <div className="mt-14">
            <div role="tablist" aria-label={labels.tabsLabel} className="mb-7 inline-flex gap-1 rounded-full border border-sr-mulberry/15 bg-white p-1">
              {(['latest', 'popular'] as const).map((t, i) => (
                <button
                  key={t}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`sr-videos-tab-${t}`}
                  aria-selected={tab === t}
                  aria-controls={`sr-videos-panel-${t}`}
                  tabIndex={tab === t ? 0 : -1}
                  onClick={() => setTab(t)}
                  onKeyDown={onTabKey}
                  className={`min-h-11 rounded-full px-5 text-sm font-extrabold transition-colors duration-200 ${focusNavy} ${
                    tab === t ? 'bg-sr-mulberry text-sr-parchment' : 'text-sr-mulberry-ink hover:text-sr-mulberry'
                  }`}
                >
                  {t === 'latest' ? labels.latest : labels.popular}
                </button>
              ))}
            </div>
            {(['latest', 'popular'] as const).map((t) => (
              <ul
                key={t}
                id={`sr-videos-panel-${t}`}
                role="tabpanel"
                aria-labelledby={`sr-videos-tab-${t}`}
                hidden={tab !== t}
                // `grid` beats the [hidden] base rule, so the display class follows the tab too (QA home-v4: both panels showed).
                className={`${tab === t ? 'grid' : 'hidden'} grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3`}
              >
                {panels[t].map((v) => (
                  <li key={v.id}>
                    <Card item={v} playLabel={labels.play} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ) : (
          staticRest.length > 0 && (
            <ul className="mt-14 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {staticRest.map((v) => (
                <li key={v.id}>
                  <Card item={v} playLabel={labels.play} />
                </li>
              ))}
            </ul>
          )
        )}
      </div>
    </section>
  );
}
