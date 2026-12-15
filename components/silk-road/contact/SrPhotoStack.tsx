'use client';
// ============================================================================
// Component: components/silk-road/contact/SrPhotoStack.tsx
// Three real photos of the team at work, fanned like prints on a desk
// (15 Dec 2026, Farjad: the contact page had no photos and no motion). They
// deal in on load, drift slightly, and spread on hover. Static under
// reduced motion. Photos come from admin «همکاران» or the shipped set.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import type { Moment } from '@/lib/team-photos';

const POSE = [
  { rotate: -7, x: '-16%', y: 18, z: 1 },
  { rotate: 5, x: '14%', y: -6, z: 2 },
  { rotate: -1.5, x: '0%', y: 40, z: 3 },
];
const SPREAD = [
  { rotate: -10, x: '-26%', y: 10 },
  { rotate: 8, x: '24%', y: -14 },
  { rotate: 0, x: '0%', y: 52 },
];

export default function SrPhotoStack({ photos }: { photos: Moment[] }) {
  const reduced = useReducedMotion();
  const three = photos.slice(0, 3);
  return (
    <motion.div className="relative mx-auto aspect-[5/4] w-full max-w-[460px]" initial="rest" animate="rest" whileHover={reduced ? undefined : 'spread'}>
      {three.map((p, i) => (
        <motion.figure
          key={p.url}
          className="absolute inset-x-[12%] top-[6%] m-0 overflow-hidden rounded-[14px] border-[5px] border-white bg-white shadow-[0_18px_40px_-18px_rgba(27,42,68,0.55)]"
          style={{ zIndex: POSE[i].z }}
          initial={reduced ? false : { opacity: 0, y: 60, rotate: 0 }}
          variants={{
            rest: { opacity: 1, x: POSE[i].x, y: POSE[i].y, rotate: POSE[i].rotate },
            spread: { opacity: 1, x: SPREAD[i].x, y: SPREAD[i].y, rotate: SPREAD[i].rotate },
          }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 20, delay: 0.12 * i }}
        >
          <div className="relative aspect-[4/3]">
            <Image src={p.url} alt={p.caption} fill sizes="(min-width: 1024px) 360px, 80vw" className="object-cover" priority={i === 2} unoptimized={!p.url.startsWith('/')} />
          </div>
          {i === 2 && p.caption && <figcaption className="bg-white px-3 py-2 text-[12.5px] font-bold text-sr-mulberry">{p.caption}</figcaption>}
        </motion.figure>
      ))}
    </motion.div>
  );
}
