// ============================================================================
// Component: components/silk-road/guide/SrOtherDestinations.tsx
// «مقصدهای دیگر را ببینید»: the way from a country hub (/pnp, /usa) to the
// full list on /destinations (spec 01 §8‌ج). v2 pages only.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import { destinationsLabels } from '@/content/fa/silk-road-labels';

export default function SrOtherDestinations({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/destinations"
      className={`group inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] hover:decoration-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry ${className}`}
    >
      {destinationsLabels.otherDestinations}
      <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" />
    </Link>
  );
}
