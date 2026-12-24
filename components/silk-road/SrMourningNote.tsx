'use client';
// ============================================================================
// Component: components/silk-road/SrMourningNote.tsx
// The slim memorial band at the top of every Persian page on 17–20 Dey 1405
// (lib/mourning.ts): the lion-and-sun flag, one line of remembrance, the
// booking notice and a link to the memorial page /fa/yad. Decided in the
// browser, so cached pages show it on the day too; the server renders
// nothing, so there is no hydration mismatch. It sits under the fixed header
// (-mt-20 / pt-20), so the transparent bar has a dark ground; a page whose
// hero also pulls up under the header (-mt-20) gets that space back below
// the band. The memorial page itself has no band. Outside production,
// ?mourning-preview shows it on any day.
// ============================================================================
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { isMourning, MEMORIAL_PATH } from '@/lib/mourning';

export default function SrMourningNote() {
  const [show, setShow] = useState(false);
  const [heroUnder, setHeroUnder] = useState(false);
  useEffect(() => {
    const preview = process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).has('mourning-preview');
    const onMemorial = window.location.pathname.replace(/\/$/, '') === `/fa${MEMORIAL_PATH}`;
    setShow(!onMemorial && (preview || isMourning()));
    setHeroUnder(Boolean(document.querySelector('#main-content .-mt-20')));
  }, []);
  if (!show) return null;
  return (
    <aside dir="rtl" lang="fa" aria-labelledby="mourning-title" className={`relative -mt-20 border-b border-neutral-800 bg-neutral-950 px-4 pb-4 pt-24 text-neutral-100 ${heroUnder ? 'mb-20' : ''}`}>
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-right">
        <div className="flex items-center gap-3">
          <Image src="/media/yad/flag.png" alt="پرچم شیر و خورشید ایران" width={48} height={24} className="h-6 w-12 shrink-0 rounded-[2px]" />
          <div>
            <h2 id="mourning-title" className="text-[15px] font-black leading-[1.8]">یادشان گرامی باد · جاویدنامان دی ۱۴۰۴</h2>
            <p className="text-[13px] leading-[1.9] text-neutral-400">از ۱۷ تا ۲۰ دی جلسه‌ای برگزار نمی‌کنیم و رزرو بسته است.</p>
          </div>
        </div>
        <Link href={`/fa${MEMORIAL_PATH}`} className="shrink-0 rounded-md border border-neutral-600 px-4 py-2 text-[13px] font-bold text-neutral-100 transition-colors hover:border-neutral-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-200">
          صفحه‌ی یادبود ←
        </Link>
      </div>
    </aside>
  );
}
