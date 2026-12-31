// ============================================================================
// Component: components/silk-road/guide/SrGuideCta.tsx
// A live call to action (FaCta) on the programme page: internal paths go
// through SrTrackedLink (locale-aware, reports nav_click, as the shell does);
// absolute URLs and /en/ paths are plain anchors, http(s) ones in a new tab
// with a hidden «(در پنجره‌ی تازه)». Same rule as the live guide's Cta.
// ============================================================================
import React from 'react';
import { ArrowLeft, ArrowRight, Send } from 'lucide-react';
import type { FaCta } from '@/lib/fa/content';
import { guideCopy, type GuideLocale } from '@/content/silk-road/guide';
import SrTrackedLink from '../SrTrackedLink';

const isExternal = (href: string) => /^https?:\/\//.test(href) || href.startsWith('/en/');

export default function SrGuideCta({ cta, className, icon = true, locale = 'fa' }: { cta: FaCta; className: string; icon?: boolean; locale?: GuideLocale }) {
  const web = /^https?:/.test(cta.href);
  const en = locale !== 'fa'; // ru: the English layout
  // The arrow points the way the line reads: left in Persian, right in English.
  const Icon = web ? Send : en ? ArrowRight : ArrowLeft;
  const nudge = en ? 'motion-safe:group-hover:translate-x-0.5' : 'motion-safe:group-hover:-translate-x-0.5';
  const inner = (
    <>
      <span>{cta.label}</span>
      {icon && <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 transition-transform duration-150 ${nudge}`} />}
      {web && <span className="sr-only"> {guideCopy(locale).newWindow}</span>}
    </>
  );
  if (isExternal(cta.href)) {
    return (
      <a href={cta.href} {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`group ${className}`}>
        {inner}
      </a>
    );
  }
  return (
    <SrTrackedLink href={cta.href} area="cta" label={cta.label} className={`group ${className}`} {...(en ? { locale } : {})}>
      {inner}
    </SrTrackedLink>
  );
}
