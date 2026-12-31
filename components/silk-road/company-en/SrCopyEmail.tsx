'use client';
// ============================================================================
// Component: components/silk-road/company-en/SrCopyEmail.tsx
// The live English contact page's copy-to-clipboard button for an email
// address, in Silk Road: 44px target, navy-panel colours, and a polite
// status line so a screen reader hears that it worked.
// ============================================================================
import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** `ru`: Russian labels for /ru/contact (31 Dec 2026); a boolean, so the translated copy adds no string. */
export default function SrCopyEmail({ email, ru = false }: { email: string; ru?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(email).then(
            () => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            },
            () => setCopied(false),
          )
        }
        aria-label={ru ? `Скопировать ${email}` : `Copy ${email}`}
        className="grid size-11 shrink-0 place-items-center rounded-full text-sr-blush hover:bg-white/10 hover:text-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
      >
        {copied ? <Check aria-hidden="true" className="h-5 w-5" /> : <Copy aria-hidden="true" className="h-5 w-5" />}
      </button>
      <span role="status" className="sr-only">
        {copied ? (ru ? 'Скопировано' : 'Copied') : ''}
      </span>
    </>
  );
}
