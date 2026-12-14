// ============================================================================
// Component: components/silk-road/booking/SrBookingAside.tsx
// The navy side panel of the booking desk (spec 08 §3 row 2b): photo, what
// happens in the session, the meta list, and a foot link to the assessment.
// ============================================================================
import React from 'react';
import { Check } from 'lucide-react';
import SlowZoom from '@/components/fa/motion/SlowZoom';
import SrTrackedLink from '../SrTrackedLink';

export default function SrBookingAside({
  title,
  lead,
  list,
  photo,
  foot,
}: {
  title: string;
  lead: string;
  list: readonly string[];
  photo: { src: string; alt: string };
  foot: { lead: string; label: string; href: string };
}) {
  return (
    <div className="flex h-full flex-col gap-5 bg-sr-mulberry-deep p-[18px] text-white sm:p-7 lg:p-8">
      {/* The desk's side pane: ~100vw minus gutters below lg, about a third of the 1120px desk above it. */}
      <SlowZoom
        src={photo.src}
        alt={photo.alt}
        sizes="(min-width: 1024px) 400px, calc(100vw - 32px)"
        priority={false}
        className="aspect-[16/10] rounded-sr-card"
      />
      <h2 className="text-[21px] font-black leading-[1.4] text-sr-parchment">{title}</h2>
      <p className="text-[14.5px] leading-[1.9] text-white/90">{lead}</p>
      <ul className="flex flex-col gap-2.5">
        {list.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[14px] font-bold leading-[1.8] text-white/90">
            <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-sr-saffron" />
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-auto border-t border-white/15 pt-4 text-[13.5px] text-white/80">
        {foot.lead}{' '}
        <SrTrackedLink
          href={foot.href}
          area="page"
          className="inline-flex min-h-11 items-center rounded-sm font-extrabold text-sr-saffron-soft underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
        >
          {foot.label}
        </SrTrackedLink>
      </p>
    </div>
  );
}
