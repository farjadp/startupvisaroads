'use client';
// ============================================================================
// Component: components/silk-road/SrBookingFrame.tsx
// Google's appointment schedule behind a click (spec 08 §5.2, §12.3). Nothing
// loads from Google until the reader asks: a sketched month under a "dust
// cover" with the binder clip and a tag, the open button, the third-party
// note and the new-tab link. Opening mounts the iframe at the same fixed
// height (no layout shift); after 12 s without onLoad the slow message
// offers the new tab and Telegram. The booking itself is Google's: no
// success state is ever shown here.
//
// Open triggers: the button, arrival with #book, or the SR_OPEN_BOOKING
// window event (any in-page «رزرو» CTA). The frame's URL is a prop and the
// caller keys the component on it (spec 19-1 hook): a new URL mounts a fresh
// frame. `onOpen` fires once per mount.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Send } from 'lucide-react';
import SrClip from './SrClip';

export const SR_OPEN_BOOKING = 'sr:open-booking';
export const SR_BOOKING_ANCHOR = 'book';

export type BookingFrameCopy = {
  frameTitle: string;
  open: string;
  opening: string;
  tag: string;
  thirdParty: string;
  slow: string;
  newTab: string;
  newWindow: string;
  skipFrame: string;
  telegram: string;
};

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const SLOW_MS = 12_000;

export default function SrBookingFrame({
  embedUrl,
  pageUrl,
  telegramUrl,
  copy,
  alternativesId,
  onOpen,
  onNewTab,
}: {
  embedUrl: string;
  pageUrl: string;
  telegramUrl: string;
  copy: BookingFrameCopy;
  /** id of the alternatives row the skip link jumps to. */
  alternativesId: string;
  onOpen?: () => void;
  onNewTab?: () => void;
}) {
  const [phase, setPhase] = useState<'idle' | 'opening' | 'loaded' | 'slow'>('idle');
  const opened = useRef(false);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  const region = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const open = () => {
    if (opened.current) return;
    opened.current = true;
    setPhase('opening');
    onOpenRef.current?.();
  };

  // QA 08 (blocker): the open button must never vanish under the keyboard.
  // It stays mounted (aria-disabled) while the calendar opens; when the frame
  // has loaded and the cover goes inert, focus moves to the calendar region
  // if it was still on the button — never dropped to <body>.
  const onFrameLoad = () => {
    setPhase('loaded');
    if (document.activeElement === button.current) region.current?.focus({ preventScroll: true });
  };
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const on = () => openRef.current();
    window.addEventListener(SR_OPEN_BOOKING, on);
    if (window.location.hash === `#${SR_BOOKING_ANCHOR}`) on();
    return () => window.removeEventListener(SR_OPEN_BOOKING, on);
  }, []);

  useEffect(() => {
    if (phase !== 'opening') return;
    const t = window.setTimeout(() => setPhase((p) => (p === 'opening' ? 'slow' : p)), SLOW_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  const live = phase !== 'idle';

  return (
    <div className="flex flex-col gap-3">
      <div
        id={SR_BOOKING_ANCHOR}
        ref={region}
        role="region"
        aria-label={copy.frameTitle}
        tabIndex={-1}
        className="relative h-[760px] scroll-mt-28 overflow-hidden rounded-sr-panel border border-sr-line-light bg-sr-blush-tint md:h-[640px] lg:h-[680px] xl:h-[720px] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
      >
        {live && (
          <>
            <a
              href={`#${alternativesId}`}
              className="absolute start-3 top-3 z-20 -translate-y-[200%] rounded-full bg-sr-mulberry px-4 py-2 text-[13px] font-extrabold text-white focus:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
            >
              {copy.skipFrame}
            </a>
            <div dir="ltr" className="absolute inset-0">
              <iframe
                id="booking-frame"
                src={embedUrl}
                title={copy.frameTitle}
                loading="lazy"
                onLoad={onFrameLoad}
                className="h-full w-full border-0 bg-white"
              />
            </div>
          </>
        )}

        {/* The cover stays mounted after load so its 250ms fade actually runs; then it is inert and click-through. */}
        <div
          inert={phase === 'loaded'}
          aria-hidden={phase === 'loaded' ? true : undefined}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-start gap-4 bg-sr-blush-tint px-5 pt-8 text-center transition-opacity duration-250 motion-reduce:transition-none md:pt-10 ${phase === 'loaded' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
        >
            {(
              <button
                ref={button}
                type="button"
                onClick={open}
                aria-controls="booking-frame"
                aria-disabled={phase !== 'idle' ? true : undefined}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sr-saffron px-7 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft active:translate-y-px aria-disabled:cursor-progress aria-disabled:opacity-60 ${ringMul}`}
              >
                {copy.open}
              </button>
            )}
            <p role="status" className={phase === 'slow' ? 'max-w-sm text-[14px] font-extrabold leading-[1.8] text-sr-mulberry' : 'sr-only'}>
              {phase === 'opening' ? copy.opening : phase === 'slow' ? copy.slow : ''}
            </p>
            {phase === 'idle' && <p className="max-w-xs text-[12.5px] leading-[1.8] text-sr-ink-muted">{copy.thirdParty}</p>}
            {(phase === 'idle' || phase === 'slow') && (
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
                <a href={pageUrl} target="_blank" rel="noopener noreferrer" onClick={onNewTab} className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                  {copy.newTab}
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                  <span className="sr-only">{copy.newWindow}</span>
                </a>
                {phase === 'slow' && (
                  <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                    <Send aria-hidden="true" className="h-3.5 w-3.5" />
                    {copy.telegram}
                  </a>
                )}
              </div>
            )}
            <div className="relative w-full mt-6 max-w-[380px]">
              <CalendarSketch active={phase === 'opening'} />
              <div
                aria-hidden="true"
                className={`absolute -top-5 end-6 flex items-start transition-[transform,opacity] duration-250 motion-reduce:transition-none ${live ? '-rotate-6 opacity-0' : 'rotate-0 opacity-100'}`}
              >
                <SrClip className="h-12 w-11 -rotate-[4deg]" />
                <span className="-ms-2 mt-9 rounded-[6px] border border-sr-saffron bg-white px-2.5 py-1 text-[11.5px] font-extrabold text-sr-gold-ink shadow-sr-card">{copy.tag}</span>
              </div>
            </div>

        </div>
      </div>
    </div>
  );
}

/** A sketched month (decorative): the cover the real calendar waits under. Slots light in turn only while opening. */
function CalendarSketch({ active }: { active: boolean }) {
  const cells = Array.from({ length: 35 }, (_, i) => i);
  const lit = new Set([9, 10, 16, 17, 23]);
  return (
    <div aria-hidden="true" className="rounded-sr-card border border-sr-line-light bg-white p-4 shadow-sr-card">
      <div className="mb-3 flex items-center justify-between">
        <span className="h-2.5 w-24 rounded-full bg-sr-mulberry/15" />
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-sr-mulberry/15" />
          <span className="size-2.5 rounded-full bg-sr-mulberry/15" />
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((i) => (
          <span
            key={i}
            className={`aspect-square rounded-[5px] ${lit.has(i) ? `bg-sr-saffron/40 ${active ? 'motion-safe:animate-pulse' : ''}` : i % 7 > 4 ? 'bg-sr-blush-tint' : 'bg-sr-blush'}`}
          />
        ))}
      </div>
    </div>
  );
}
