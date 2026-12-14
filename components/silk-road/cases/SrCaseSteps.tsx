'use client';

// ============================================================================
// Component: components/silk-road/cases/SrCaseSteps.tsx
// The feature's three connected steps (spec 13 §5c): ARIA tabs with roving
// tabindex, automatic activation, RTL arrows through lib/silk-road/keys.
// Every panel is in the server HTML (closed ones hidden); after hydration the
// closed ones carry hidden="until-found", so find-in-page opens them
// (beforematch selects the tab). One feature per page, so the ids are fixed.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { nextIndex } from '@/lib/silk-road/keys';
import { toPersianDigits } from '@/lib/fa/format';
import { focusGold } from '../journal/ui';
import SrLatin from '../guide/SrLatin';

export type CaseStep = { title: string; lines: string[] };

export default function SrCaseSteps({ steps, label }: { steps: CaseStep[]; label: string }) {
  const [active, setActive] = useState(0);
  const [moved, setMoved] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  // Find-in-page reveals a hidden="until-found" panel: select its tab.
  useEffect(() => {
    const off: (() => void)[] = [];
    panels.current.forEach((p, i) => {
      if (!p) return;
      const on = () => {
        setActive(i);
        setMoved(true);
      };
      p.addEventListener('beforematch', on);
      off.push(() => p.removeEventListener('beforematch', on));
    });
    return () => off.forEach((f) => f());
  }, []);

  // React serialises hidden as a boolean, so the server sends hidden=""; after
  // hydration the closed panels become hidden="until-found" (findable).
  useEffect(() => {
    panels.current.forEach((p, i) => {
      if (p && i !== active) p.setAttribute('hidden', 'until-found');
    });
  }, [active]);

  if (steps.length === 0) return null;
  if (steps.length === 1)
    return (
      <div className="text-[14.5px] font-medium leading-[1.8] text-white">
        {steps[0].lines.map((l) => (
          <p key={l}>
            <SrLatin text={l} />
          </p>
        ))}
      </div>
    );

  const select = (i: number) => {
    setActive(i);
    setMoved(true);
    tabs.current[i]?.focus();
  };

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label={label} className={`grid gap-1.5 ${steps.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`cs-feat-tab-${i + 1}`}
              aria-selected={on}
              aria-controls={`cs-feat-panel-${i + 1}`}
              tabIndex={on ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                const n = nextIndex(i, e.key, steps.length, 'rtl');
                if (n === null) return;
                e.preventDefault();
                select(n);
              }}
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-sr-row border px-2 py-1.5 text-center text-[12.5px] font-extrabold leading-[1.4] transition-colors duration-150 ${focusGold} ${
                on ? 'border-sr-saffron bg-sr-saffron text-sr-mulberry-deep' : 'border-white/[0.16] text-sr-mist hover:border-sr-saffron hover:text-white'
              }`}
            >
              <span className="text-[11px] opacity-80">{toPersianDigits(String(i + 1).padStart(2, '0'))}</span>
              <span>{s.title}</span>
            </button>
          );
        })}
      </div>
      {steps.map((s, i) => (
        <div
          key={s.title}
          ref={(el) => {
            panels.current[i] = el;
          }}
          role="tabpanel"
          id={`cs-feat-panel-${i + 1}`}
          aria-labelledby={`cs-feat-tab-${i + 1}`}
          tabIndex={0}
          hidden={i !== active}
          className={`min-h-[54px] rounded-sm text-[14.5px] font-medium leading-[1.8] text-white ${focusGold} ${moved && i === active ? 'motion-safe:animate-sr-panel' : ''}`}
        >
          {s.lines.map((l, k) => (
            <p key={k} className={k > 0 ? 'mt-1.5 text-[13.5px] text-sr-mist' : undefined}>
              <SrLatin text={l} />
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
