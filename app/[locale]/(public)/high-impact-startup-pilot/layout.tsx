// /en/high-impact-startup-pilot in the website v2 frame (Silk type, palette and width) until it has
// a v2 template of its own; /fa/high-impact-startup-pilot is untouched. See SrBespokeLayout.
import type { ReactNode } from 'react';
import SrBespokeLayout from '@/components/silk-road/bespoke/SrBespokeLayout';

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <SrBespokeLayout locale={locale}>{children}</SrBespokeLayout>;
}
