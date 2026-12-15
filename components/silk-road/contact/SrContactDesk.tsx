'use client';
// ============================================================================
// Component: components/silk-road/contact/SrContactDesk.tsx
// Spec 22-1 §3 row 3: the route chooser (right) beside the live form panel
// (left); one column below lg, chooser first. The chooser is a radiogroup of
// SrRadioCard with a roving tabindex and RTL arrows (lib/silk-road/keys); a
// pick updates the status line (aria-live) and the one CTA's href and label.
// «همکاری» also sets the form's objective to the live B2B option.
// Without JavaScript the CTA still works with the default option.
// ============================================================================
import React, { useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import { nextIndex } from '@/lib/silk-road/keys';
import { chooserObjective, type ChooserKey, type ChooserOption } from '@/lib/silk-road/contact-chooser';
import { SrRadioCard } from '../SrChoiceCard';
import { goldPill } from '../buttons';
import SrContactForm from './SrContactForm';
import { contactWords as cw } from './words';

const H2 = 'text-[22px] font-black leading-[1.45] text-sr-mulberry md:text-[26px]';

export default function SrContactDesk({
  options,
  objectives,
  formHeading,
  formBody,
}: {
  options: ChooserOption[];
  objectives: readonly string[];
  formHeading: string;
  formBody: string;
}) {
  const [sel, setSel] = useState(0);
  const [picked, setPicked] = useState<{ value: string; n: number } | null>(null);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const cur = options[sel];

  const pick = (i: number) => {
    setSel(i);
    const obj = chooserObjective(options[i].key as ChooserKey, objectives);
    // n makes a repeated «همکاری» pick re-apply after the visitor changed the select.
    if (obj) setPicked((p) => ({ value: obj, n: (p?.n ?? 0) + 1 }));
  };

  const onKey = (i: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      return pick(i);
    }
    const n = nextIndex(i, e.key, options.length, 'rtl');
    if (n === null) return;
    e.preventDefault();
    pick(n);
    refs.current[n]?.focus();
  };

  const cta = cur.href.startsWith('#') ? (
    <a href={cur.href} className={goldPill}>
      {cur.cta}
      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
    </a>
  ) : (
    <Link href={cur.href} className={goldPill}>
      {cur.cta}
      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
    </Link>
  );

  return (
    <div className="mx-auto grid max-w-sr-wide gap-6 lg:grid-cols-[1fr_1.05fr]">
      <div className="self-start rounded-sr-ticket border border-sr-line-light bg-sr-blush-tint p-5 md:p-7">
        <h2 id="ct-chooser" className={H2}>
          {cw.chooserHeading}
        </h2>
        <div role="radiogroup" aria-labelledby="ct-chooser" className="mt-5 grid gap-2.5">
          {options.map((o, i) => (
            <SrRadioCard
              key={o.key}
              checked={i === sel}
              label={o.title}
              detail={o.sub}
              tabIndex={i === sel ? 0 : -1}
              onSelect={() => pick(i)}
              onKeyDown={onKey(i)}
              buttonRef={(el) => {
                refs.current[i] = el;
              }}
            />
          ))}
        </div>
        <p aria-live="polite" className="mt-4 text-[13.5px] font-extrabold text-sr-gold-ink">
          <span key={cur.key} className="motion-safe:animate-sr-fade">
            {cw.chooserStatus(cur.title)}
          </span>
        </p>
        <div className="mt-3">{cta}</div>
      </div>

      <div className="rounded-sr-ticket border border-sr-line-light bg-white p-5 shadow-sr-card md:p-8">
        <h2 id="ct-form" className={H2}>
          {formHeading}
        </h2>
        <p className="mb-6 mt-2 text-[15px] leading-[1.9] text-sr-ink">{formBody}</p>
        <SrContactForm picked={picked} />
      </div>
    </div>
  );
}
