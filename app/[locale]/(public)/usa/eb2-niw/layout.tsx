// Structured data for the English page; see components/GuideJsonLd.tsx. The
// English page renders in the website v2 frame (SrBespokeLayout).
import type { ReactNode } from 'react';
import GuideJsonLd from '@/components/GuideJsonLd';
import SrBespokeLayout from '@/components/silk-road/bespoke/SrBespokeLayout';

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      {locale === 'en' && <GuideJsonLd path="/usa/eb2-niw" />}
      <SrBespokeLayout locale={locale}>{children}</SrBespokeLayout>
    </>
  );
}
