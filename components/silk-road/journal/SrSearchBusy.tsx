'use client';
// ============================================================================
// Component: components/silk-road/journal/SrSearchBusy.tsx
// The results area while a new search is on its way (spec 16 §5h): the
// search form fires `sr:search-pending`; the area takes aria-busy and fades
// to 60 %. The server remounts it with each new state (key), which clears it;
// a search that never lands clears after 8 s.
// ============================================================================
import React, { useEffect, useState } from 'react';

export default function SrSearchBusy({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const on = () => setBusy(true);
    window.addEventListener('sr:search-pending', on);
    return () => window.removeEventListener('sr:search-pending', on);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const t = window.setTimeout(() => setBusy(false), 8000);
    return () => window.clearTimeout(t);
  }, [busy]);
  return (
    <div aria-busy={busy || undefined} className={`transition-opacity duration-150 ${busy ? 'opacity-60' : ''} ${className}`}>
      {children}
    </div>
  );
}
