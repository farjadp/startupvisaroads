// ============================================================================
// Component: components/silk-road/legal/SrLegalDocNav.tsx
// The document switcher (spec 24 §5.2): links, not tabs. The current
// document is navy and marked aria-current="page"; «حدود خدمات» is a
// fragment of the terms.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import type { LegalDocKey } from '@/lib/silk-road/legal';

const item =
  'flex min-h-11 items-center rounded-sr-row border px-3.5 py-2 text-[13.5px] font-extrabold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export default function SrLegalDocNav({ current }: { current: LegalDocKey }) {
  const docs: { key: LegalDocKey | 'scope'; label: string; href: string }[] = [
    { key: 'privacy', label: 'سیاست حریم خصوصی', href: '/privacy' },
    { key: 'terms', label: 'شرایط استفاده از خدمات', href: '/terms' },
    { key: 'scope', label: 'حدود خدمات', href: current === 'terms' ? '#scope' : '/terms#scope' },
  ];
  return (
    <nav aria-label="اسناد حقوقی">
      <ul className="flex flex-col gap-2 md:flex-row lg:flex-col">
        {docs.map((d) => (
          <li key={d.key} className="md:flex-1">
            {d.key === current ? (
              <span aria-current="page" className={`${item} border-sr-mulberry bg-sr-mulberry text-white`}>
                {d.label}
              </span>
            ) : d.href.startsWith('#') ? (
              <a href={d.href} className={`${item} border-sr-line-light bg-white text-sr-mulberry hover:border-sr-gold-ink`}>
                {d.label}
              </a>
            ) : (
              <Link href={d.href} className={`${item} border-sr-line-light bg-white text-sr-mulberry hover:border-sr-gold-ink`}>
                {d.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
