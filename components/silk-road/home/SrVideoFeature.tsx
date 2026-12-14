'use client';

// ============================================================================
// Component: components/silk-road/home/SrVideoFeature.tsx
// «از یوتیوب فرجاد» on the v2 home (Farjad's review, 14 Dec 2026): one large
// featured video and the others smaller beside it, plus the channel link.
//
// Lite: each video is a thumbnail facade (a real button); the nocookie
// iframe loads only on click, inside the same fixed 16:9 box, so nothing
// moves. No third-party script on page load. The VideoObject JSON-LD is the
// same builder the live rail uses. The data has no durations, so none are
// shown. The featured thumbnail is the 1280px one (checked to exist for the
// three home videos); the small ones use the 480px one.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpLeft, Play } from 'lucide-react';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import { CHANNEL_URL, thumb, thumbMax, videoJsonLd, viewsLabel, type Video } from '@/content/fa/videos';

type Labels = { heading: string; intro?: string; channel: string; play: string };

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';

function Facade({ video, size, playLabel }: { video: Video; size: 'large' | 'small'; playLabel: string }) {
  const [playing, setPlaying] = useState(false);
  // The play button unmounts on click; hand focus to the player so it never falls back to <body>.
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);
  const large = size === 'large';
  const views = viewsLabel(video);
  return (
    <figure className="group flex flex-col">
      <div className={`relative aspect-video overflow-hidden bg-sr-mulberry-deep ${large ? 'rounded-sr-panel' : 'rounded-sr-card'}`}>
        {playing ? (
          <iframe
            ref={frame}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&hl=fa`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`${playLabel}: ${video.title}`} className={`absolute inset-0 h-full w-full ${focusNavy} focus-visible:-outline-offset-4`}>
            <Image
              src={large ? thumbMax(video.id) : thumb(video.id)}
              alt=""
              fill
              sizes={large ? '(min-width: 1024px) 760px, 100vw' : '(min-width: 1024px) 380px, 100vw'}
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.03]"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-sr-mulberry-deep/75 via-transparent to-transparent" />
            {/* Play mark: a saffron disc in the centre; it grows a little on hover. The
                triangle points right in both directions (media controls do not mirror), so its
                optical centre sits left of its box: a physical 2px nudge right centres it. */}
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sr-saffron text-sr-mulberry-deep shadow-sr-popover ring-8 ring-sr-saffron/25 transition-transform duration-200 motion-safe:group-hover:scale-110 ${large ? 'size-20' : 'size-14'}`}
            >
              <Play className={`${large ? 'h-8 w-8' : 'h-6 w-6'} translate-x-0.5 fill-current`} />
            </span>
            {large && (
              <span className="absolute bottom-5 start-5 inline-flex items-center gap-2 rounded-full bg-sr-mulberry-deep/80 px-4 py-1.5 text-sm font-bold text-sr-parchment">
                {playLabel}
              </span>
            )}
          </button>
        )}
      </div>
      <figcaption className={large ? 'mt-4' : 'mt-3'}>
        <span className={`block font-black text-sr-mulberry ${large ? 'text-xl leading-[1.6] lg:text-2xl' : 'text-[15px] leading-[1.7]'}`}>{video.title}</span>
        {views && <span className="mt-1 block text-sm text-sr-ink-muted">{views}</span>}
      </figcaption>
    </figure>
  );
}

export default function SrVideoFeature({ videos, labels }: { videos: Video[]; labels: Labels }) {
  if (videos.length === 0) return null;
  const [featured, ...rest] = videos;
  return (
    <section aria-labelledby="sr-videos-heading" className="bg-sr-parchment px-[5.5%] py-[84px] text-sr-mulberry">
      <JsonLd data={videoJsonLd(videos)} />
      <div className="mx-auto max-w-[1180px]">
        <Reveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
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
            className={`group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-[1.5px] border-sr-mulberry px-5 text-sm font-extrabold transition-colors duration-200 hover:border-sr-saffron hover:bg-sr-saffron ${focusNavy}`}
          >
            <bdi>{labels.channel}</bdi>
            <ArrowUpLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </a>
        </Reveal>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <Facade video={featured} size="large" playLabel={labels.play} />
          </Reveal>
          {rest.length > 0 && (
            <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-1">
              {rest.map((v, i) => (
                <Reveal key={v.id} as="li" delay={0.1 + i * 0.1}>
                  <Facade video={v} size="small" playLabel={labels.play} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
