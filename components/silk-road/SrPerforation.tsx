// ============================================================================
// Component: components/silk-road/SrPerforation.tsx
// The ticket tear line shared by the 07 lead postcard and the 08 «پس از رزرو»
// ticket (spec 08 §2): a 2px dashed rule with a half-circle notch at each
// end. The notches take the colour of the surface behind the card (spec 08
// §12.5), so the card looks punched out of the page. Decorative.
// ============================================================================
import React from 'react';

export default function SrPerforation({ notch = 'bg-white', className = '' }: { notch?: string; className?: string }) {
  return (
    <div aria-hidden="true" className={`relative h-0 border-t-2 border-dashed border-sr-line-light ${className}`}>
      <span className={`absolute -start-[10px] -top-[10px] size-[18px] rounded-full border-[1.5px] border-sr-saffron ${notch}`} />
      <span className={`absolute -end-[10px] -top-[10px] size-[18px] rounded-full border-[1.5px] border-sr-saffron ${notch}`} />
    </div>
  );
}
