'use client';
// ============================================================================
// Component: components/silk-road/SrUnlessHere.tsx
// Renders its children unless the reader is already on `href` (locale-less
// path). Used by the CTA band so /fa/which-path and /fa/book-meeting do not
// offer a button to themselves (spec 07 §3, 08 §3 row 6).
// ============================================================================
import React from 'react';
import { usePathname } from '@/navigation';

export default function SrUnlessHere({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  return pathname === href ? null : <>{children}</>;
}
