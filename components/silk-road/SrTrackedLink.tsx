'use client';

// ============================================================================
// Component: components/silk-road/SrTrackedLink.tsx
// An internal link that reports nav_click, so the server-rendered Silk Road
// band and footer keep the tracking the current shell has (lib/analytics).
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { trackNav } from '@/lib/analytics';

export default function SrTrackedLink({
  href,
  area,
  label,
  className,
  children,
}: {
  href: string;
  area: 'header' | 'footer' | 'cta' | 'page';
  /** Analytics label when the children are not plain text. */
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => trackNav({ locale: 'fa', area, label: label ?? (typeof children === 'string' ? children : href), href })}
    >
      {children}
    </Link>
  );
}
