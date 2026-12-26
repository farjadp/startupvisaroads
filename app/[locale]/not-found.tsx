// ============================================================================
// app/[locale]/not-found.tsx
// The 404 page: an airport departures board over a night airfield
// (components/silk-road/not-found). Rendered inside app/[locale]/layout.tsx,
// so it brings no <html> of its own. Next.js serves it with status 404 and a
// noindex robots tag. Note: middleware sends a /fa path to /en only when that
// English page exists (lib/fa/redirects.ts), so a missing /fa address ends
// here in Persian.
// ============================================================================
import React from 'react';
import { getLocale } from 'next-intl/server';
import { preloadSrFonts, srShellFontClass } from '@/lib/silk-road/fonts';
import SrDepartures from '@/components/silk-road/not-found/SrDepartures';

export default async function NotFoundPage() {
  const locale = (await getLocale()) === 'fa' ? 'fa' : 'en';
  preloadSrFonts();
  return (
    <div data-sr-shell="" lang={locale} dir={locale === 'fa' ? 'rtl' : 'ltr'} className={srShellFontClass}>
      <SrDepartures locale={locale} />
    </div>
  );
}
