// ============================================================================
// Component: components/silk-road/bespoke/SrBespokeLayout.tsx
// A route layout's way into SrBespokeFrame: on /en, with the English v2
// switch and the 'country' template on, the page renders inside the frame
// (Silk type, palette and width); on /fa, or with the switch off, it renders
// as before. For older English pages that have no v2 template of their own
// (FAQ, privacy, terms, the High Impact pilot, data reports, the US EB-1,
// EB-2 NIW and EB-5 pages). Use it only in a leaf route's layout: every page
// below it is framed.
// ============================================================================
import type { ReactNode } from 'react';
import SrBespokeFrame from './SrBespokeFrame';
import { siteV2TemplateFor } from '@/lib/silk-road/site-v2';

export default function SrBespokeLayout({ locale, children }: { locale: string; children: ReactNode }) {
  // ru (31 Dec 2026) is laid out like en: its faq, privacy and terms take the same frame.
  if ((locale === 'en' || locale === 'ru') && siteV2TemplateFor('en', 'country')) return <SrBespokeFrame>{children}</SrBespokeFrame>;
  return <>{children}</>;
}
