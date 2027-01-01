'use client';

// ============================================================================
// Component: components/silk-road/SrTrackedLink.tsx
// An internal link that reports nav_click, so the server-rendered Silk Road
// band and footer keep the tracking the current shell has (lib/analytics).
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { trackNav } from '@/lib/analytics';
import { localeless } from '@/lib/silk-road/links';

export default function SrTrackedLink({
  href,
  area,
  label,
  className,
  children,
  locale = 'fa',
}: {
  href: string;
  area: 'header' | 'footer' | 'cta' | 'page';
  /** Analytics label when the children are not plain text. */
  label?: string;
  className?: string;
  children: React.ReactNode;
  /** Analytics locale; the Persian site by default. */
  locale?: 'en' | 'fa' | 'ru';
}) {
  // next-intl's Link adds the locale; never let a caller's /fa or /en double it.
  const path = localeless(href);
  return (
    <Link
      href={path}
      className={className}
      onClick={() => trackNav({ locale, area, label: label ?? (typeof children === 'string' ? children : path), href: path })}
    >
      {children}
    </Link>
  );
}
