'use client';
// «چاپ یا ذخیره به‌صورت PDF» (spec 24 §5.5): the browser's own print dialog.
// Rendered only after hydration, so without JS there is no dead button.
import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';

export default function SrPrintButton({ label }: { label: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sr-row border-[1.5px] border-sr-mulberry bg-white px-4 text-[13.5px] font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-blush-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry"
    >
      <Printer aria-hidden="true" className="h-4 w-4" />
      {label}
    </button>
  );
}
