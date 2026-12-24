// ============================================================================
// Component: components/silk-road/not-found/SrSky.tsx
// The night airfield behind the 404 departures board: stars, two cruising
// planes with contrails, one plane taking off from the near runway and one
// landing on the far runway, runway lights and a control tower. Decoration
// only (aria-hidden). The sky is mirrored in Persian so the planes fly right
// to left. Under reduced motion the moving planes are replaced by still ones.
// ============================================================================
import React from 'react';

function Plane({ className = '', beacon = true }: { className?: string; beacon?: boolean }) {
  return (
    <svg viewBox="0 0 120 40" className={className} focusable="false">
      <path d="M10 16 L4 3 L12 3 L26 16 Z" className="fill-sr-saffron" />
      <path d="M8 20 L2 26 L8 26 L20 21 Z" className="fill-sr-saffron-soft" />
      <path d="M6 22 C6 18 10 16 16 16 L100 16 C108 16 116 19 118 21 C116 23 108 24 100 24 L16 24 C10 24 6 23 6 22 Z" className="fill-white" />
      <path d="M48 22 L66 22 L52 36 L44 36 Z" className="fill-sr-parchment-edge" />
      <rect x="50" y="27" width="11" height="4" rx="2" className="fill-sr-sheet-4" />
      <path d="M106 18 L112 19.4 L110 20.4 L105 20.4 Z" className="fill-sr-mulberry" />
      {[30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90, 96].map((x) => (
        <circle key={x} cx={x} cy="19.5" r="1.1" className="fill-sr-mulberry" />
      ))}
      <rect x="14" y="21" width="88" height="1" className="fill-sr-saffron" />
      {beacon && <circle cx="5" cy="3.5" r="1.8" className="fill-[#E8836B] motion-safe:animate-sr-blink" />}
    </svg>
  );
}

const STARS = [
  'left-[6%] top-[8%]', 'left-[14%] top-[22%]', 'left-[23%] top-[6%]', 'left-[31%] top-[15%]', 'left-[42%] top-[4%]',
  'left-[51%] top-[19%]', 'left-[58%] top-[9%]', 'left-[66%] top-[26%]', 'left-[73%] top-[5%]', 'left-[81%] top-[17%]',
  'left-[88%] top-[8%]', 'left-[95%] top-[24%]', 'left-[37%] top-[30%]', 'left-[9%] top-[36%]', 'left-[77%] top-[34%]',
];

const LIGHT_DELAYS = ['[animation-delay:0s]', '[animation-delay:0.2s]', '[animation-delay:0.4s]', '[animation-delay:0.6s]', '[animation-delay:0.8s]', '[animation-delay:1s]', '[animation-delay:1.2s]', '[animation-delay:1.4s]'];

export default function SrSky() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rtl:-scale-x-100">
      {/* stars */}
      {STARS.map((pos, i) => (
        <span
          key={pos}
          className={`absolute h-[2px] w-[2px] rounded-full bg-white/60 ${pos} motion-safe:animate-sr-blink ${i % 3 === 0 ? '[animation-duration:3.2s]' : i % 3 === 1 ? '[animation-duration:4.4s]' : '[animation-duration:5.6s]'}`}
        />
      ))}

      {/* cruising planes with contrails */}
      <div className="absolute left-0 top-[12%] hidden motion-safe:block motion-safe:animate-sr-cruise">
        <div className="flex items-center opacity-50">
          <span className="h-px w-40 bg-gradient-to-r from-transparent to-white/50 md:w-72" />
          <Plane className="w-12 md:w-16" beacon={false} />
        </div>
      </div>
      <div className="absolute left-0 top-[30%] hidden motion-safe:block motion-safe:animate-sr-cruise-slow">
        <div className="flex items-center opacity-30">
          <span className="h-px w-24 bg-gradient-to-r from-transparent to-white/50 md:w-48" />
          <Plane className="w-8 md:w-10" beacon={false} />
        </div>
      </div>

      {/* the field */}
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-sr-mulberry-deep" />
      {/* far runway */}
      <div className="absolute inset-x-0 bottom-[17%] h-[3px] bg-sr-mulberry" />
      {/* near runway with its centre line */}
      <div className="absolute inset-x-0 bottom-[7%] h-[14px] bg-sr-mulberry">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.35)_0_18px,transparent_18px_40px)]" />
      </div>
      {/* runway lights, chasing */}
      <div className="absolute inset-x-[4%] bottom-[5.2%] flex justify-between">
        {LIGHT_DELAYS.map((d) => (
          <span key={d} className={`h-[5px] w-[5px] rounded-full bg-sr-saffron motion-safe:animate-sr-blink ${d}`} />
        ))}
      </div>

      {/* control tower */}
      <div className="absolute bottom-[17%] right-[7%] flex flex-col items-center">
        <span className="h-[6px] w-[6px] rounded-full bg-[#E8836B] motion-safe:animate-sr-blink" />
        <span className="mt-1 h-5 w-12 rounded-t-md border border-sr-saffron/40 bg-sr-mulberry [box-shadow:inset_0_-8px_0_rgba(201,161,91,0.35)]" />
        <span className="h-16 w-4 bg-sr-mulberry md:h-24" />
      </div>

      {/* take-off from the near runway */}
      <div className="absolute bottom-[8%] left-0 hidden motion-safe:block motion-safe:animate-sr-takeoff">
        <Plane className="w-28 md:w-40" />
      </div>
      {/* landing on the far runway */}
      <div className="absolute bottom-[17.4%] left-0 hidden motion-safe:block motion-safe:animate-sr-landing">
        <Plane className="w-16 md:w-24" />
      </div>

      {/* reduced motion: still planes */}
      <div className="absolute bottom-[8%] left-[12%] hidden motion-reduce:block">
        <Plane className="w-28 md:w-40" beacon={false} />
      </div>
      <div className="absolute left-[58%] top-[16%] hidden -rotate-12 opacity-70 motion-reduce:block">
        <Plane className="w-16 md:w-20" beacon={false} />
      </div>
    </div>
  );
}
