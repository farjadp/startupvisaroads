import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { metaFor } from '@/lib/i18n/ru/meta';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return metaFor('/contact', locale);
}

export default function SegmentLayout({ children }: { children: ReactNode }) {
  return children;
}
