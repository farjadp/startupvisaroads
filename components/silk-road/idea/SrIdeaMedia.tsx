'use client';

// ============================================================================
// Component: components/silk-road/idea/SrIdeaMedia.tsx
// The moving parts of /fa/idea-assessment:
//   SrIdeaClip   an 8-second silent recording of the tool. Plays once when it
//                comes into view, never on its own under reduced motion, and
//                always has a pause / play-again button.
//   SrIdeaVideo  the YouTube introduction. A thumbnail until it is clicked
//                (no YouTube script or cookie before that); each chapter
//                starts the player at its own second.
//   SrIdeaRoad   the four stations. The dotted line draws and the stations
//                light up one after the other. Only decoration moves; the text is always there.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { thumb, thumbMax } from '@/content/fa/videos';
import { ideaPage } from '@/content/fa/idea-assessment';

const EASE = [0.16, 1, 0.3, 1] as const;

export function SrIdeaClip() {
  const c = ideaPage.hero.clip;
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        // Refused autoplay (data saver, low power) leaves the poster and the button.
        v.play().catch(() => undefined);
      },
      { threshold: 0.5 },
    );
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  };
  return (
    <figure>
      <div className="relative overflow-hidden rounded-sr-panel border border-white/15 shadow-sr-sheet">
        <video
          ref={ref}
          src={c.src}
          poster={c.poster}
          width={1200}
          height={800}
          muted
          playsInline
          preload="metadata"
          aria-label={c.alt}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          className="block h-auto w-full"
        />
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm leading-[1.8] text-white/80">
        {c.caption}
        <button
          type="button"
          onClick={toggle}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm font-extrabold text-sr-saffron-soft hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
        >
          {playing ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
          {playing ? c.pause : c.play}
        </button>
      </figcaption>
    </figure>
  );
}

export function SrIdeaVideo() {
  const v = ideaPage.video;
  const [start, setStart] = useState<number | null>(null);
  const [src, setSrc] = useState(thumbMax(v.id));
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The pressed thumbnail is gone, so focus moves to the player.
    if (start !== null) frame.current?.focus({ preventScroll: true });
  }, [start]);
  const open = (at: number) => {
    setStart(at);
    if (box.current && box.current.getBoundingClientRect().top < 80) box.current.scrollIntoView({ block: 'center' });
  };
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-12">
      <div ref={box} className="group relative aspect-video h-fit overflow-hidden rounded-sr-panel bg-sr-mulberry-deep">
        {start === null ? (
          <button type="button" onClick={() => open(0)} aria-label={`${v.play}: ${v.name}`} className="absolute inset-0 h-full w-full focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sr-saffron">
            <Image src={src} onError={() => setSrc(thumb(v.id))} alt="" fill sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
            <span aria-hidden="true" className="absolute bottom-[7%] left-[5%] grid size-14 place-items-center md:size-[72px] rounded-full bg-sr-saffron text-sr-mulberry-deep shadow-sr-popover ring-8 ring-sr-saffron/25 transition-transform duration-200 motion-safe:group-hover:scale-110">
              <Play className="h-6 w-6 translate-x-0.5 md:h-7 md:w-7 fill-current" />
            </span>
          </button>
        ) : (
          <iframe
            key={start}
            ref={frame}
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&hl=fa&start=${start}`}
            title={v.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        )}
      </div>
      <ul aria-label={v.listLabel} className="border-t border-sr-line-light">
        {v.chapters.map((c) => (
          <li key={c.at} className="border-b border-sr-line-light">
            <button
              type="button"
              onClick={() => open(c.at)}
              aria-current={start === c.at ? 'true' : undefined}
              className={`flex min-h-[52px] w-full items-center gap-4 text-start text-base font-bold transition-colors duration-150 hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry ${start === c.at ? 'text-sr-gold-ink' : 'text-sr-mulberry'}`}
            >
              <span className="w-12 shrink-0 font-sr-num text-[15px] font-semibold text-sr-gold-ink">{c.time}</span>
              {c.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SrIdeaRoad() {
  const reduced = useReducedMotion();
  const steps = ideaPage.path.steps;
  const at = (delay: number, duration: number) => (reduced ? { duration: 0 } : { delay, duration, ease: EASE });
  return (
    <motion.div initial="off" whileInView="on" viewport={{ once: true, margin: '-15% 0px' }} className="relative mt-10 lg:mt-14">
      <motion.span
        aria-hidden="true"
        variants={{ off: { clipPath: 'inset(0 0 100% 100%)' }, on: { clipPath: 'inset(0 0 0% 0%)' } }}
        transition={at(0, 2.2)}
        className="sr-reveal absolute bottom-6 right-[9px] top-3 border-r-2 border-dotted border-sr-saffron/70 lg:bottom-auto lg:left-0 lg:right-3 lg:top-[9px] lg:border-r-0 lg:border-t-2"
      />
      <ol className="relative grid gap-9 lg:grid-cols-4 lg:gap-8">
        {steps.map((s, i) => (
          <li key={s.title} className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-5 lg:block">
            <motion.span
              aria-hidden="true"
              variants={{ off: { boxShadow: '0 0 0px 0px rgba(201,161,91,0)' }, on: { boxShadow: '0 0 22px 7px rgba(201,161,91,0.5)' } }}
              transition={at(0.25 + i * 0.4, 0.7)}
              className="mt-2 block size-4 rounded-full bg-sr-saffron lg:mt-0.5"
            />
            <div>
              <h3 className="text-xl font-black leading-[1.6] text-sr-saffron-soft lg:mt-5">{s.title}</h3>
              <p className="mt-2 text-[15.5px] leading-[1.95] text-white/85">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </motion.div>
  );
}
