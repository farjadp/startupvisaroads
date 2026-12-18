'use client';
// ============================================================================
// Component: components/consent/ConsentGate.tsx
// Renders its children (the GA4 and OpenAI pixel <Script> tags) only after
// the visitor has accepted non-essential cookies. Server HTML never contains
// them, so nothing loads before a choice, and nothing loads after "Reject".
// ============================================================================
import { useEffect, useState, type ReactNode } from 'react';
import { CONSENT_CHANGE_EVENT, consentFromCookieString, type ConsentValue } from '@/lib/consent';

export default function ConsentGate({ children }: { children: ReactNode }) {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    setGranted(consentFromCookieString(document.cookie) === 'granted');
    const on = (e: Event) => setGranted((e as CustomEvent<ConsentValue>).detail === 'granted');
    window.addEventListener(CONSENT_CHANGE_EVENT, on);
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, on);
  }, []);

  return granted ? <>{children}</> : null;
}
