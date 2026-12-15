// ============================================================================
// Component: components/guide/EnGuide.tsx
// The English guide, in the design its switch picks: website v2 template 03
// (SrGuideLayout, locale "en") when siteV2TemplateFor('en', 'guide') is on —
// the English v2 shell is on and 'guide' is in EN_V2_TEMPLATES
// (lib/silk-road/site-v2.ts) — and EnGuideLayout, exactly as before,
// otherwise. Same props, same content module, same SEO layer either way.
// Persian pages never come here.
// ============================================================================
import React from 'react';
import EnGuideLayout from './EnGuideLayout';
import SrGuideLayout from '@/components/silk-road/guide/SrGuideLayout';
import { siteV2TemplateFor } from '@/lib/silk-road/site-v2';

export type EnGuideProps = React.ComponentProps<typeof EnGuideLayout>;

export default function EnGuide(props: EnGuideProps) {
  return siteV2TemplateFor('en', 'guide') ? <SrGuideLayout {...props} locale="en" /> : <EnGuideLayout {...props} />;
}
