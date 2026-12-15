'use client';

// ============================================================================
// Component: components/fa/motion/SlowZoom.tsx
// A full-bleed photograph that settles in, then breathes: a very slow scale
// back and forth, the way a landscape hero holds the eye without anything
// on the page actually moving. Reduced motion gets the still photograph,
// set instantly from the same server markup (no hydration mismatch).
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';

export default function SlowZoom({
  src,
  alt,
  className,
  sizes = '100vw',
  priority = true,
}: {
  src: string;
  alt: string;
  className?: string;
  /** next/image sizes: pass the real rendered width when the photo is not full-bleed. */
  sizes?: string;
  priority?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`}>
      <motion.div
        className="sr-reveal absolute inset-0"
        initial={{ scale: 1.12, opacity: 0 }}
        animate={reduced ? { scale: 1, opacity: 1 } : { scale: [1.12, 1, 1.05], opacity: 1 }}
        transition={reduced ? { duration: 0 } : {
          scale: { duration: 26, times: [0, 0.08, 1], ease: 'easeOut', repeat: Infinity, repeatType: 'mirror' },
          opacity: { duration: 1.2, ease: 'easeOut' },
        }}
      >
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" unoptimized={!src.startsWith("/")} />
      </motion.div>
    </div>
  );
}
