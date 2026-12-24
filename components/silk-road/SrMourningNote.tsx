'use client';
// ============================================================================
// Component: components/silk-road/SrMourningNote.tsx
// The condolence note at the top of every Persian page on 17–20 Dey 1405
// (lib/mourning.ts). Decided in the browser, so cached pages show it on the
// day too; the server renders nothing, so there is no hydration mismatch.
// It sits under the fixed header (-mt-20 / pt-20), so the transparent bar has
// a dark ground; a page whose hero also pulls up under the header (-mt-20)
// gets that space back below the note. Outside production, ?mourning-preview
// shows it on any day.
// ============================================================================
import React, { useEffect, useState } from 'react';
import { isMourning } from '@/lib/mourning';

export default function SrMourningNote() {
  const [show, setShow] = useState(false);
  const [heroUnder, setHeroUnder] = useState(false);
  useEffect(() => {
    const preview = process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).has('mourning-preview');
    setShow(preview || isMourning());
    setHeroUnder(Boolean(document.querySelector('#main-content .-mt-20')));
  }, []);
  if (!show) return null;
  return (
    <aside dir="rtl" lang="fa" aria-labelledby="mourning-title" className={`relative -mt-20 border-b border-neutral-700 bg-neutral-950 px-4 pb-6 pt-24 text-neutral-100 sm:pb-8 sm:pt-28 ${heroUnder ? 'mb-20' : ''}`}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
        <span aria-hidden="true" className="h-8 w-[3px] rotate-45 rounded-full bg-neutral-100" />
        <h2 id="mourning-title" className="text-[20px] font-black leading-[1.6]">یادشان گرامی باد</h2>
        <p className="text-[15px] font-bold leading-[2]">
          در سالگرد جان‌باختگان دی ۱۴۰۴، در اندوه خانواده‌هایشان و همه‌ی مردم ایران شریکیم.
        </p>
        <p className="text-[14px] leading-[2] text-neutral-300">
          از ۱۷ تا ۲۰ دی جلسه‌ای برگزار نمی‌کنیم و رزرو جلسه بسته است. پیام‌هایتان را می‌خوانیم و پس از این روزها پاسخ می‌دهیم.
        </p>
      </div>
    </aside>
  );
}
