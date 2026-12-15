'use client';

// ============================================================================
// Component: components/silk-road/resources/SrResourceVersions.tsx
// Every file of a multi-file resource (spec 18 §5.2): title, chips, a
// download link and a 44px copy-link button. Copy says so for 2 s on success
// and, unlike the guides' rail, also when the clipboard refuses; the
// download link works either way.
// ============================================================================
import React, { useEffect, useState } from 'react';
import { ArrowDown, Check, Link2, X } from 'lucide-react';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import { focusNavy } from '@/components/silk-road/journal/ui';
import { resourceLabels as L } from '@/content/fa/resources';

export type VersionRow = { title: string; href: string; meta: string[] };

function Row({ v }: { v: VersionRow }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const t = window.setTimeout(() => setState('idle'), 2000);
    return () => window.clearTimeout(t);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(v.href, window.location.origin).href);
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return (
    <li className="flex flex-col gap-3 border-t border-sr-line-light py-3 first:border-t-0 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-extrabold text-sr-mulberry">
          <SrLatin text={v.title} />
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="مشخصات">
          {v.meta.map((m) => (
            <li key={m} className="rounded-full border border-sr-line-light bg-white px-2.5 py-0.5 text-xs font-bold text-sr-mulberry">
              <SrLatin text={m} />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <a
          href={v.href}
          download
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-sr-mulberry px-5 text-[13px] font-extrabold text-white transition-colors hover:bg-sr-mulberry-deep active:translate-y-px md:flex-none ${focusNavy}`}
        >
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
          {L.versionDownload}
          <span className="sr-only">: {v.title}</span>
        </a>
        <button
          type="button"
          onClick={copy}
          aria-label={state === 'failed' ? L.copyFailed : L.copyOf(v.title)}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sr-control-edge bg-white text-sr-mulberry transition-colors hover:bg-sr-blush ${focusNavy}`}
        >
          {state === 'copied' ? <Check className="h-4 w-4" aria-hidden="true" /> : state === 'failed' ? <X className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
      {state === 'failed' && <p className="text-xs font-bold text-sr-danger md:hidden">{L.copyFailed}</p>}
      <span aria-live="polite" className="sr-only">
        {state === 'copied' ? L.copied : state === 'failed' ? L.copyFailed : ''}
      </span>
    </li>
  );
}

export default function SrResourceVersions({ rows, headingId }: { rows: VersionRow[]; headingId: string }) {
  return (
    <section aria-labelledby={headingId} className="mt-5 rounded-sr-card border border-sr-line-light bg-sr-blush-tint px-4 py-2">
      <h2 id={headingId} className="pt-2 text-sm font-black text-sr-mulberry">
        {L.versions}
      </h2>
      <ul>
        {rows.map((v) => (
          <Row key={v.href} v={v} />
        ))}
      </ul>
    </section>
  );
}
