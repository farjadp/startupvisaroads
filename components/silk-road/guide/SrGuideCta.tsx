// ============================================================================
// Component: components/silk-road/guide/SrGuideCta.tsx
// A live call to action (FaCta) on the programme page: internal paths go
// through SrTrackedLink (locale-aware, reports nav_click, as the shell does);
// absolute URLs and /en/ paths are plain anchors, http(s) ones in a new tab
// with a hidden «(در پنجره‌ی تازه)». Same rule as the live guide's Cta.
// ============================================================================
import React from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import type { FaCta } from '@/lib/fa/content';
import { programmeLabels } from '@/content/fa/silk-road-labels';
import SrTrackedLink from '../SrTrackedLink';

const isExternal = (href: string) => /^https?:\/\//.test(href) || href.startsWith('/en/');

export default function SrGuideCta({ cta, className, icon = true }: { cta: FaCta; className: string; icon?: boolean }) {
  const web = /^https?:/.test(cta.href);
  const Icon = web ? Send : ArrowLeft;
  const inner = (
    <>
      <span>{cta.label}</span>
      {icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" />}
      {web && <span className="sr-only"> {programmeLabels.newWindow}</span>}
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
    <SrTrackedLink href={cta.href} area="cta" label={cta.label} className={`group ${className}`}>
      {inner}
    </SrTrackedLink>
  );
}
