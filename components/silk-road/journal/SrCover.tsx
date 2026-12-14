// ============================================================================
// Component: components/silk-road/journal/SrCover.tsx
// A magazine card's picture (spec 09 §5f), first match wins:
//   1. the article's own cover (alt = the article title, live parity);
//   2. no cover, country category → that country's licensed atlas photo,
//      alt "" (it does not depict the article), slightly desaturated;
//   3. otherwise the catalogue card (creative 5): a ruled index card drawn
//      in CSS with a gold margin rule, the category label and the route arc.
//      No logo, no wordmark, no words from the title. aria-hidden.
// Fills its parent (the caller sets the box size: no layout shift). No hooks.
// No text is ever laid over a cover (QA 14 Dec): covers print their own title.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { isDataImageUrl } from '@/lib/seo';
import { coverFallback, minutesLabel } from '@/lib/silk-road/journal';
import SrRouteMark from './SrRouteMark';

export default function SrCover({
  src,
  alt,
  categorySlug,
  categoryLabel,
  minutes,
  sizes,
  priority = false,
  eager = false,
  zoom = true,
  className = '',
}: {
  src: string | null;
  alt: string;
  categorySlug?: string | null;
  categoryLabel?: string | null;
  minutes?: number;
  sizes: string;
  priority?: boolean;
  /** Above the fold but not the LCP (first archive row). */
  eager?: boolean;
  /** Card hover scales the picture 1.03 (transform only). */
  zoom?: boolean;
  className?: string;
}) {
  const hover = zoom ? 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.03]' : '';
  if (src)
    return (
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={675}
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : eager ? 'eager' : 'lazy'}
        unoptimized={isDataImageUrl(src)}
        // Own covers print the title in the picture. Every caller's box is 16:9 like the covers, so
        // object-cover crops nothing on a 16:9 cover and only trims the edges of an odd one; no zoom.
        className={`h-full w-full object-cover object-center ${className}`}
      />
    );
  const photo = coverFallback(categorySlug);
  if (photo)
    return (
      <Image
        src={`/fa/img/${photo}.webp`}
        alt=""
        width={1200}
        height={675}
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : eager ? 'eager' : 'lazy'}
        className={`h-full w-full object-cover saturate-[.85] ${hover} ${className}`}
      />
    );
  // The catalogue card: pale ground, a ruled line every 22px, the gold margin rule on the start side.
  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden border-s-2 border-sr-saffron bg-sr-blush-tint bg-[repeating-linear-gradient(180deg,transparent_0,transparent_21px,theme(colors.sr.line-light)_21px,theme(colors.sr.line-light)_22px)] ${className}`}
    >
      {categoryLabel && <span className="absolute start-4 top-3 text-xs font-extrabold text-sr-gold-ink">{categoryLabel}</span>}
      {minutes !== undefined && (
        <span className="absolute end-4 top-3 rounded-[4px] border border-sr-navy/30 bg-white px-1.5 text-[11.5px] font-extrabold leading-5 text-sr-navy">{minutesLabel(minutes)}</span>
      )}
      <SrRouteMark className="absolute bottom-3 end-4 h-[22px] w-[132px]" />
    </div>
  );
}
