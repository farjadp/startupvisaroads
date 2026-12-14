// ============================================================================
// Component: components/silk-road/SrField.tsx
// One labelled form control (spec 07 §5 Form accessibility): a visible
// label, an optional hint and an inline error, both tied to the control with
// aria-describedby; aria-invalid when the error shows. Inputs carry a 3:1
// border at rest (ink-muted/70) and the mulberry ring on focus (the gold ring
// fails on white, 2.40:1). `ref` reaches the control so a form can move focus
// to its first error.
// ============================================================================
import React from 'react';

const CONTROL =
  'block w-full min-h-12 rounded-sr-card border-[1.5px] border-sr-ink-muted/70 bg-white px-4 py-3 text-[15px] text-sr-mulberry-ink transition-colors duration-150 placeholder:text-sr-ink-muted hover:border-sr-mulberry focus-visible:border-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry aria-[invalid=true]:border-sr-danger';

type Common = { id: string; label: string; hint?: string; error?: string; required?: boolean; requiredLabel?: string };

type InputProps = Common & { as?: 'input' } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> & { ref?: React.Ref<HTMLInputElement> };
type AreaProps = Common & { as: 'textarea' } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & { ref?: React.Ref<HTMLTextAreaElement> };
type SelectProps = Common & { as: 'select'; children: React.ReactNode } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id'> & { ref?: React.Ref<HTMLSelectElement> };

export default function SrField(props: InputProps | AreaProps | SelectProps) {
  const { id, label, hint, error, required, requiredLabel, as = 'input', ...rest } = props as Common & { as?: string } & Record<string, unknown>;
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  const shared = { id, required, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, className: CONTROL };
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13.5px] font-extrabold text-sr-mulberry">
        {label}
        {required && requiredLabel && <span className="ms-1.5 text-[12px] font-bold text-sr-ink-muted">({requiredLabel})</span>}
      </label>
      {as === 'textarea' ? (
        <textarea {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} {...shared} />
      ) : as === 'select' ? (
        <select {...(rest as React.SelectHTMLAttributes<HTMLSelectElement>)} {...shared} />
      ) : (
        <input {...(rest as React.InputHTMLAttributes<HTMLInputElement>)} {...shared} />
      )}
      {hint && (
        <p id={hintId} className="text-[12.5px] leading-[1.7] text-sr-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} className="text-[13px] font-bold leading-[1.7] text-sr-danger">
          {error}
        </p>
      )}
    </div>
  );
}
