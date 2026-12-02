// ============================================================================
// components/pnp/fges/ui.tsx
// Small shared parts of the Foreign Graduate Entrepreneur widgets: number and
// money formats per language, and a radio group styled as chips. The chips
// are native radios in a fieldset, so arrow keys, screen readers and RTL work
// without any code of ours.
// ============================================================================
import React from 'react';
import { type Lang, num } from '@/components/guide/visual/kit';

/** CAD 8,922 · ۸٬۹۲۲ دلار */
export const money = (n: number, lang: Lang) =>
  lang === 'fa' ? `${num(n.toLocaleString('en-US').replace(/,/g, '٬'), 'fa')} دلار` : `CAD ${n.toLocaleString('en-US')}`;

const FOCUS = 'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--rp)]';

export function Chips<T extends string>({
  name,
  legend,
  help,
  options,
  value,
  onChange,
  hideLegend = false,
}: {
  name: string;
  legend: string;
  help?: string;
  options: { value: T; label: string; points?: string }[];
  value: T | null;
  onChange: (v: T) => void;
  hideLegend?: boolean;
}) {
  return (
    <fieldset className="min-w-0" aria-describedby={help ? `${name}-help` : undefined}>
      <legend className={hideLegend ? 'sr-only' : 'text-base font-bold leading-snug'}>{legend}</legend>
      {help && <p id={`${name}-help`} className="mt-1 text-sm leading-relaxed text-[#1a1a1a]/65">{help}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only scroll-mb-36" />
            <span
              className={`flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#1a1a1a]/25 bg-white px-4 py-2 text-sm leading-snug transition-colors hover:border-[#1a1a1a] peer-checked:border-[var(--rp)] peer-checked:bg-[var(--rp)] peer-checked:text-white ${FOCUS}`}
            >
              {o.label}
              {o.points && <span className="text-sm font-bold opacity-70 lg:text-xs">{o.points}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Tick({ checked, onChange, label, points, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; points?: string; disabled?: boolean }) {
  return (
    <label className={`flex min-h-11 items-center gap-3 text-sm leading-snug ${disabled ? 'text-[#1a1a1a]/55' : 'cursor-pointer'}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 scroll-mb-36 accent-[#1a1a1a]" />
      <span>{label}</span>
      {points && <span dir="ltr" className="text-sm font-bold text-[#1a1a1a]/65 lg:text-xs">{points}</span>}
    </label>
  );
}

/** A horizontal bar drawn as an SVG stroke, so its length needs no inline style. Grows from the reading edge. */
export function Bar({ value, max, tone = 'primary', className = 'h-2' }: { value: number; max: number; tone?: 'primary' | 'accent'; className?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <svg viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true" className={`block w-full overflow-hidden rounded-full rtl:-scale-x-100 ${className}`}>
      <rect width="100" height="4" className="fill-[#1a1a1a]/10" />
      <rect height="4" width="100" x={pct - 100} className={`motion-safe:transition-all motion-safe:duration-500 ${tone === 'accent' ? 'fill-[var(--ra)]' : 'fill-[var(--rp)]'}`} />
    </svg>
  );
}
