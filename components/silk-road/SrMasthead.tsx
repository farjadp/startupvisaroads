// ============================================================================
// Component: components/silk-road/SrMasthead.tsx
// The navy inner-page masthead (spec 01 §3‌ج row 1, Stitch 01 .vr-masthead):
// breadcrumb, h1, sub, an optional photograph at 42% under the masthead scrim,
// and the dotted gold arc along the foot. Shared: inner pages from 01 on.
// (The specialist guide's two-column masthead is guide/SrMasthead.tsx.)
//
// The arc is mirrored from Stitch so it runs right to left (foundation §5):
// the white origin sits at the start (right), the gold destination at the
// end (left). It draws once (900 ms) and the gold dot fades in after it;
// under reduced motion both are whole from the start. The photo settles
// 1 → 1.04 once (900 ms). CSS only, so nothing waits for hydration; the h1
// is never delayed.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';
/** Stitch .vr-masthead-arc path, mirrored (x → 1440 − x) so the route runs right to left. */
const ARC_D = 'M 1330 88 Q 920 12, 520 62 T 110 34';
const dot = 'absolute -translate-x-1/2 -translate-y-1/2 rounded-full';

export type Crumb = { label: string; href?: string };

export default function SrMasthead({
  crumbs,
  title,
  titleId,
  sub,
  image,
  arc = true,
}: {
  crumbs: Crumb[];
  title: string;
  titleId: string;
  sub?: string;
  /** public/fa/img/<key>.webp; alt "" when the photo is decorative. */
  image?: { key: string; alt: string };
  arc?: boolean;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-white/[0.18] bg-sr-mulberry-deep text-white">
      {image && (
        <div aria-hidden={image.alt ? undefined : true} className="absolute inset-0 -z-20">
          <Image
            src={`/fa/img/${image.key}.webp`}
            alt={image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_46%] opacity-[0.42] motion-safe:animate-sr-push"
          />
        </div>
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-sr-masthead-scrim" />

      {arc && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 opacity-[0.72] md:h-[88px] lg:h-28">
          <svg viewBox="0 0 1440 112" preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <mask id={`${titleId}-arc`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="1480" height="152">
                <path d={ARC_D} pathLength={1} strokeDasharray="1" fill="none" stroke="white" strokeWidth="24" className="animate-sr-route [animation-delay:0ms] [animation-duration:900ms] motion-reduce:animate-none" />
              </mask>
            </defs>
            <path d={ARC_D} mask={`url(#${titleId}-arc)`} fill="none" strokeWidth="2.2" strokeDasharray="0.1 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-sr-saffron" />
          </svg>
          {/* Origin (1330, 88): white, unlabelled. Destination (110, 34): gold dot in its ring. */}
          <span className={`${dot} left-[92.36%] top-[78.57%] h-2 w-2 bg-white`} />
          <span className="absolute left-[7.64%] top-[30.36%] -translate-x-1/2 -translate-y-1/2">
            <span className="grid h-6 w-6 place-items-center rounded-full border-[1.5px] border-sr-saffron/35 motion-safe:animate-sr-fade motion-safe:[animation-delay:700ms]">
              <span className="h-2.5 w-2.5 rounded-full bg-sr-saffron" />
            </span>
          </span>
        </div>
      )}

      <div className="relative mx-auto flex max-w-sr-wide flex-col items-start gap-[14px] px-[5.5%] pb-20 pt-7 md:pb-24 md:pt-9 lg:pb-28">
        <nav aria-label="breadcrumb" className="text-[13px] font-bold text-sr-saffron-soft">
          <ol className="flex flex-wrap items-center gap-2">
            {crumbs.map((c, i) => (
              <React.Fragment key={c.label}>
                {i > 0 && (
                  <li aria-hidden="true" className="opacity-55">
                    /
                  </li>
                )}
                <li>
                  {c.href !== undefined ? (
                    <Link href={c.href} className={`inline-flex min-h-6 items-center rounded-sm transition-colors duration-150 hover:text-white hover:underline ${focusGold}`}>
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-white">
                      {c.label}
                    </span>
                  )}
                </li>
              </React.Fragment>
            ))}
          </ol>
        </nav>
        <h1 id={titleId} className="max-w-[24ch] text-[34px] font-black leading-[1.2] text-white [text-wrap:balance] md:text-[clamp(34px,4.2vw,54px)]">
          {title}
        </h1>
        {sub && (
          <p className="max-w-[58ch] text-base leading-[1.8] text-white/90 [text-wrap:pretty] motion-safe:animate-[fadeUp_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">
            {sub}
          </p>
        )}
      </div>
    </header>
  );
}
