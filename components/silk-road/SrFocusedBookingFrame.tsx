'use client';
// ============================================================================
// Component: components/silk-road/SrFocusedBookingFrame.tsx
// SrBookingFrame inside a focusable region (QA 14 Dec, templates 21 and 22).
// When the reader opens the calendar, the button that opened it unmounts;
// without this, focus fell to <body>. The region (tabIndex -1, labelled by
// the frame title) takes focus instead, so the next Tab reaches the skip
// link and the frame. Not on page load: arrival with #book opens the frame
// but leaves focus where the browser put it. SrBookingFrame itself is
// unchanged (owned by the booking branch).
// ============================================================================
import React, { useEffect, useRef } from 'react';
import SrBookingFrame from './SrBookingFrame';

type FrameProps = React.ComponentProps<typeof SrBookingFrame>;

export default function SrFocusedBookingFrame({ onOpen, ...props }: FrameProps) {
  const region = useRef<HTMLDivElement>(null);
  const ready = useRef(false);
  useEffect(() => {
    const t = window.setTimeout(() => {
      ready.current = true;
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div ref={region} role="region" aria-label={props.copy.frameTitle} tabIndex={-1} className="rounded-sr-panel outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-mulberry">
      <SrBookingFrame
        {...props}
        onOpen={() => {
          onOpen?.();
          if (ready.current) window.setTimeout(() => region.current?.focus({ preventScroll: true }), 0);
        }}
      />
    </div>
  );
}
