// ============================================================================
// app/not-found.tsx
// The global 404 for paths outside /fa and /en (middleware sends almost every
// request into a locale first, so this is rare): the same departures board as
// app/[locale]/not-found.tsx, in English. It has no layout above it, so it
// brings its own <html> and <body>.
// ============================================================================
import React from 'react';
import './globals.css';
import { srShellFontClass } from '@/lib/silk-road/fonts';
import SrDepartures from '@/components/silk-road/not-found/SrDepartures';

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr">
      <body className={`m-0 antialiased ${srShellFontClass}`}>
        <div data-sr-shell="">
          <SrDepartures locale="en" />
        </div>
      </body>
    </html>
  );
}
