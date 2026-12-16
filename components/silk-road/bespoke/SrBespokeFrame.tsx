// ============================================================================
// Component: components/silk-road/bespoke/SrBespokeFrame.tsx
// Website v2 (C04 Silk Road) for the hand-built English route pages
// (/en/country/*, /en/startup-visa-canada/*), behind
// siteV2TemplateFor('en', 'country'). Those pages keep their own body: every
// word, heading, link, widget and JSON-LD block stays as live. The frame
// gives them the v2 type and line spacing, and marks them with
// data-sr-bespoke so app/sr-bespoke.css (scripts/sr-bespoke-css.mjs) recolours
// their hard-coded country palette to the Silk one. Their RouteProvider takes
// SR_ROUTE_THEME, so the shared route blocks (rail, folds, calculators) turn
// navy and gold the same way the v2 guides do.
// ============================================================================
import type { ReactNode } from 'react';
import '@/app/sr-bespoke.css';
import '@/app/sr-bespoke-layout.css';
import { SR_LTR_LEADING } from '../ltr-leading';

export default function SrBespokeFrame({ children }: { children: ReactNode }) {
  return (
    <div
      data-sr-bespoke=""
      className={`font-sr [&_.font-serif]:font-sr [&_.font-serif]:font-bold [&_.font-sans]:font-sr [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)] ${SR_LTR_LEADING}`}
    >
      {children}
    </div>
  );
}
