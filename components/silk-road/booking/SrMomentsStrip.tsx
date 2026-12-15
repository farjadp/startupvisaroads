// ============================================================================
// Component: components/silk-road/booking/SrMomentsStrip.tsx
// A row of real photos of the team at work (calls, events), from admin
// «همکاران» or the shipped set (lib/team-photos.ts). Each photo rises in as
// it scrolls into view and zooms a little on hover; static under reduced
// motion. Server component; Reveal does the motion.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import Reveal from '@/components/fa/motion/Reveal';
import type { Moment } from '@/lib/team-photos';

export default function SrMomentsStrip({ heading, lead, photos }: { heading: string; lead: string; photos: Moment[] }) {
  if (photos.length === 0) return null;
  return (
    <section aria-labelledby="sr-moments" className="bg-white px-4 py-14 md:px-[5.5%]">
      <div className="mx-auto max-w-sr-desk">
        <Reveal className="mb-6 flex max-w-2xl flex-col gap-2">
          <h2 id="sr-moments" className="text-[24px] font-black leading-[1.4] text-sr-mulberry">
            {heading}
          </h2>
          <p className="text-[14.5px] leading-[1.9] text-sr-mulberry-ink">{lead}</p>
        </Reveal>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {photos.slice(0, 5).map((p, i) => (
            <Reveal as="li" key={p.url} delay={0.06 * i} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
              <figure className="group relative m-0 h-full overflow-hidden rounded-sr-card bg-sr-blush-tint">
                <div className={`relative ${i === 0 ? 'aspect-[4/3] h-full' : 'aspect-[4/3]'}`}>
                  <Image
                    src={p.url}
                    alt={p.caption}
                    fill
                    sizes={i === 0 ? '(min-width: 768px) 560px, 100vw' : '(min-width: 768px) 280px, 50vw'}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    unoptimized={!p.url.startsWith('/')}
                  />
                </div>
                {p.caption && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sr-mulberry-deep/85 to-transparent px-3 pb-2 pt-6 text-[12.5px] font-bold text-white">
                    {p.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
