// ============================================================================
// Component: components/silk-road/SrCostLayers.tsx
// /fa/pricing masthead, the live «سه هزینه‌ی جدا» figure redrawn as three
// stacked paper strips (spec 06 §12.1): only the top one (saffron edge) is
// ours, the two under it are the government's and third parties'. Fixed
// chrome from CHROME.fa.layers, no amounts. The strips slide in from the
// start edge once, 80 ms apart; static under reduced motion.
// ============================================================================
import React from 'react';

export default function SrCostLayers({ labels }: { labels: { title: string; ours: string; gov: string; third: string } }) {
  const strips = [
    { text: labels.ours, cls: 'z-30 border-s-4 border-sr-saffron bg-sr-parchment text-sr-mulberry font-black', delay: '' },
    { text: labels.gov, cls: 'z-20 -mt-1.5 ms-3 bg-sr-parchment-edge text-sr-mulberry-ink font-bold', delay: 'motion-safe:[animation-delay:80ms]' },
    { text: labels.third, cls: 'z-10 -mt-1.5 ms-6 bg-sr-sheet-3 text-sr-mulberry-ink font-bold', delay: 'motion-safe:[animation-delay:160ms]' },
  ];
  return (
    <figure className="mt-7 max-w-[420px]">
      <figcaption className="mb-2.5 text-[13px] font-black text-sr-saffron-soft">{labels.title}</figcaption>
      <ul className="m-0 flex list-none flex-col p-0">
        {strips.map((s) => (
          <li
            key={s.text}
            className={`relative rounded-sr-row px-4 py-2.5 text-[13.5px] shadow-sr-paper motion-safe:animate-sr-from-x motion-safe:[--sr-from:-24px] rtl:motion-safe:[--sr-from:24px] ${s.cls} ${s.delay}`}
          >
            {s.text}
          </li>
        ))}
      </ul>
    </figure>
  );
}
